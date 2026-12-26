import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SITE_ORIGIN = Deno.env.get("ALLOWED_SITE_ORIGIN") || "https://haralampos2009.github.io";
const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

const corsHeaders = {
  "Access-Control-Allow-Origin": SITE_ORIGIN,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

function reply(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ error: "method_not_allowed" }, 405);
  if ((req.headers.get("origin") || SITE_ORIGIN) !== SITE_ORIGIN) return reply({ error: "origin_not_allowed" }, 403);

  try {
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token) return reply({ error: "login_required" }, 401);
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    const caller = authData?.user;
    if (authError || !caller) return reply({ error: "invalid_session" }, 401);

    const { data: roleRow, error: roleError } = await admin.from("site_roles").select("role").eq("user_id", caller.id).maybeSingle();
    if (roleError) throw roleError;
    if (!["creator", "admin"].includes(roleRow?.role || "")) return reply({ error: "moderator_role_required" }, 403);

    const body = await req.json().catch(() => null);
    const operation = String(body?.operation || "");
    let result;

    if (operation === "list-guardian") {
      const status = String(body?.status || "pending");
      let query = admin.from("guardian_review_queue")
        .select("id,content_type,content_id,author_id,author_name,content_excerpt,reasons,severity,status,created_at,reviewed_at")
        .order("created_at", { ascending: false })
        .limit(100);
      if (status !== "all") {
        if (!["pending", "reviewed", "dismissed"].includes(status)) return reply({ error: "invalid_guardian_status" }, 400);
        query = query.eq("status", status);
      }
      const { data, error } = await query;
      if (error) throw error;
      return reply({ success: true, records: data || [] });
    }
    if (operation === "set-guardian-status") {
      const id = Number(body?.id);
      const status = String(body?.status || "");
      if (!Number.isSafeInteger(id) || id <= 0) return reply({ error: "invalid_guardian_record_id" }, 400);
      if (!["reviewed", "dismissed"].includes(status)) return reply({ error: "invalid_guardian_review_status" }, 400);
      const { data, error } = await admin.from("guardian_review_queue")
        .update({ status, reviewed_at: new Date().toISOString(), reviewed_by: caller.id })
        .eq("id", id)
        .select("id,status")
        .maybeSingle();
      if (error) throw error;
      if (!data) return reply({ error: "guardian_record_not_found" }, 404);
      return reply({ success: true, record: data });
    }

    if (operation === "list-bans") {
      const { data, error } = await admin.rpc("server_list_site_bans", { p_caller_id: caller.id });
      if (error) throw error;
      return reply({ success: true, bans: data || [] });
    }
    if (operation === "list-warnings") {
      const { data, error } = await admin.rpc("server_list_site_warnings", { p_caller_id: caller.id });
      if (error) throw error;
      return reply({ success: true, warnings: data || [] });
    }
    if (operation === "set-ban" || operation === "unban") {
      const email = String(body?.email || "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply({ error: "enter_a_valid_email" }, 400);
      const duration = operation === "unban" ? 0 : body?.duration_minutes === null ? null : Number(body?.duration_minutes);
      if (duration !== null && ![0, 60, 1440, 10080, 43200].includes(duration)) return reply({ error: "invalid_ban_duration" }, 400);
      const reason = String(body?.reason || "").trim().slice(0, 300);
      const { error } = await admin.rpc("server_set_site_ban", {
        p_caller_id: caller.id,
        p_target_email: email,
        p_duration_minutes: duration,
        p_ban_reason: reason || null,
      });
      if (error) throw error;
      return reply({ success: true, email, unbanned: duration === 0 });
    }
    if (operation === "issue-warning") {
      const email = String(body?.email || "").trim().toLowerCase();
      const reason = String(body?.reason || "").trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply({ error: "enter_a_valid_email" }, 400);
      if (!reason) return reply({ error: "warning_reason_required" }, 400);
      const { data, error } = await admin.rpc("server_issue_site_warning", {
        p_caller_id: caller.id,
        p_target_email: email,
        p_warning_reason: reason.slice(0, 300),
      });
      if (error) throw error;
      result = Array.isArray(data) ? data[0] : data;
      return reply({ success: true, result });
    }

    return reply({ error: "invalid_operation" }, 400);
  } catch (error) {
    console.error("manage-moderation failed:", error);
    return reply({ error: error instanceof Error ? error.message : "temporarily_unavailable" }, 503);
  }
});

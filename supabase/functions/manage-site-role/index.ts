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

async function findUserByEmail(email: string) {
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    const match = data.users.find((item) => (item.email || "").toLowerCase() === email);
    if (match) return match;
    if (data.users.length < 1000) break;
  }
  return null;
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

    const { data: callerRole, error: roleError } = await admin
      .from("site_roles").select("role").eq("user_id", caller.id).maybeSingle();
    if (roleError) throw roleError;
    if (callerRole?.role !== "creator") return reply({ error: "creator_role_required" }, 403);

    const body = await req.json().catch(() => null);
    const operation = String(body?.operation || "");

    if (operation === "list") {
      const [users, rolesResult] = await Promise.all([
        (async () => {
          const all = [];
          for (let page = 1; page <= 20; page++) {
            const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
            if (error) throw error;
            all.push(...data.users);
            if (data.users.length < 1000) break;
          }
          return all;
        })(),
        admin.from("site_roles").select("user_id,role"),
      ]);
      if (rolesResult.error) throw rolesResult.error;
      const roleMap = new Map((rolesResult.data || []).map((item) => [item.user_id, item.role]));
      const accounts = users.map((item) => ({
        user_id: item.id,
        email: item.email || "",
        role: roleMap.get(item.id) || "user",
      })).sort((a, b) => a.email.localeCompare(b.email));
      return reply({ success: true, accounts });
    }

    if (operation === "set") {
      const email = String(body?.email || "").trim().toLowerCase();
      const role = String(body?.role || "");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply({ error: "enter_a_valid_email" }, 400);
      if (!["creator", "admin", "user"].includes(role)) return reply({ error: "invalid_role" }, 400);

      const target = await findUserByEmail(email);
      if (!target) return reply({ error: "account_not_found" }, 404);
      if (target.id === caller.id) return reply({ error: "cannot_change_your_own_role" }, 400);

      let result;
      if (role === "user") {
        result = await admin.from("site_roles").delete().eq("user_id", target.id);
      } else {
        result = await admin.from("site_roles").upsert({ user_id: target.id, role }, { onConflict: "user_id" });
      }
      if (result.error) throw result.error;
      return reply({ success: true, email, role });
    }

    return reply({ error: "invalid_operation" }, 400);
  } catch (error) {
    console.error("manage-site-role failed:", error);
    return reply({ error: error instanceof Error ? error.message : "temporarily_unavailable" }, 503);
  }
});

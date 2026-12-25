import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SITE_ORIGIN = Deno.env.get("ALLOWED_SITE_ORIGIN") || "https://haralampos2009.github.io";
const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

const corsHeaders = {
  "Access-Control-Allow-Origin": SITE_ORIGIN,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info, x-supabase-api-version",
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
    const user = authData?.user;
    if (authError || !user) return reply({ error: "invalid_session" }, 401);

    const { data: roleRow, error: roleError } = await admin
      .from("site_roles").select("role").eq("user_id", user.id).maybeSingle();
    if (roleError) throw roleError;
    if (!["creator", "admin"].includes(roleRow?.role || "")) {
      return reply({ error: "creator_or_admin_role_required" }, 403);
    }

    const body = await req.json().catch(() => null);

    // Built-in cards are hidden through a public tombstone table.
    if (body?.action === "delete_builtin") {
      const key = String(body?.key || "");
      const allowedKeys = new Set([
        "roblox-studio", "luau", "vscode", "powershell",
        "windows-terminal", "python", "nodejs",
      ]);
      if (!allowedKeys.has(key)) return reply({ error: "invalid_builtin_executor_key" }, 400);
      const { error: hideError } = await admin.from("executor_hidden_defaults").upsert({
        entry_key: key,
        hidden_by: user.id,
        hidden_at: new Date().toISOString(),
      }, { onConflict: "entry_key" });
      if (hideError) throw hideError;
      return reply({ success: true, hidden_key: key });
    }

    // Creator/Admin users may remove any community directory entry.
    if (body?.action === "delete") {
      const id = Number(body?.id);
      if (!Number.isSafeInteger(id) || id <= 0) return reply({ error: "invalid_executor_id" }, 400);
      const { data: deleted, error: deleteError } = await admin
        .from("executors").delete().eq("id", id).select("id").maybeSingle();
      if (deleteError) throw deleteError;
      if (!deleted) return reply({ error: "executor_not_found" }, 404);
      return reply({ success: true, deleted_id: deleted.id });
    }

    const name = String(body?.name || "").trim();
    const platform = String(body?.platform || "");
    const description = String(body?.description || "").trim();
    const version = String(body?.version || "See official website").trim();
    const officialUrl = String(body?.official_url || "").trim();

    if (name.length < 2 || name.length > 80) return reply({ error: "name_must_be_2_to_80_characters" }, 400);
    if (!["roblox", "pc", "roblox pc"].includes(platform)) return reply({ error: "invalid_platform" }, 400);
    if (description.length < 5 || description.length > 600) return reply({ error: "description_must_be_5_to_600_characters" }, 400);
    if (version.length > 80) return reply({ error: "version_is_too_long" }, 400);
    if (officialUrl.length > 500) return reply({ error: "official_url_is_too_long" }, 400);

    let parsedUrl: URL;
    try { parsedUrl = new URL(officialUrl); } catch { return reply({ error: "enter_a_valid_official_url" }, 400); }
    if (!["https:", "http:"].includes(parsedUrl.protocol) || !parsedUrl.hostname) {
      return reply({ error: "official_url_must_use_http_or_https" }, 400);
    }

    const { data, error } = await admin.from("executors").insert({
      name, platform, description, version: version || "See official website",
      official_url: parsedUrl.toString(), created_by: user.id,
    }).select("id,name,platform,description,version,official_url,created_at").single();
    if (error) throw error;

    return reply({ success: true, executor: data });
  } catch (error) {
    console.error("manage-executor failed:", error);
    return reply({ error: error instanceof Error ? error.message : "temporarily_unavailable" }, 503);
  }
});

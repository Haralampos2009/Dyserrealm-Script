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
    if (roleRow?.role !== "creator") return reply({ error: "creator_role_required" }, 403);

    const body = await req.json().catch(() => null);
    if (body?.operation !== "delete") return reply({ error: "invalid_operation" }, 400);

    const postId = Number(body?.post_id);
    if (!Number.isSafeInteger(postId) || postId <= 0) return reply({ error: "invalid_post_id" }, 400);

    const { data: deleted, error: deleteError } = await admin
      .from("posts").delete().eq("id", postId).select("id").maybeSingle();
    if (deleteError) throw deleteError;
    if (!deleted) return reply({ error: "post_not_found" }, 404);

    return reply({ success: true, deleted_id: deleted.id });
  } catch (error) {
    console.error("manage-post failed:", error);
    return reply({ error: error instanceof Error ? error.message : "temporarily_unavailable" }, 503);
  }
});

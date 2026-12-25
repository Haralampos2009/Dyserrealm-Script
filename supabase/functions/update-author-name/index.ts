import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ALLOWED_ORIGIN = Deno.env.get("ALLOWED_SITE_ORIGIN") || "https://haralampos2009.github.io";

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Vary": "Origin",
    },
  });
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || ALLOWED_ORIGIN;
  if (origin !== ALLOWED_ORIGIN) return reply({ error: "origin_not_allowed" }, 403);
  if (req.method === "OPTIONS") return new Response("ok", {
    headers: {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin",
    },
  });
  if (req.method !== "POST") return reply({ error: "method_not_allowed" }, 405);

  try {
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\\s+/i, "");
    if (!token) return reply({ error: "login_required" }, 401);

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    if (authError || !authData.user) return reply({ error: "invalid_session" }, 401);

    const body = await req.json().catch(() => null);
    const displayName = typeof body?.display_name === "string" ? body.display_name.trim() : "";
    if (displayName.length < 2 || displayName.length > 40) {
      return reply({ error: "display_name_must_be_2_to_40_characters" }, 400);
    }

    const userId = authData.user.id;
    const metadata = { ...(authData.user.user_metadata || {}), display_name: displayName };
    const { error: metadataError } = await admin.auth.admin.updateUserById(userId, { user_metadata: metadata });
    if (metadataError) return reply({ error: "account_name_update_failed" }, 503);

    const updates = await Promise.all([
      admin.from("realm_profiles").update({ display_name: displayName, updated_at: new Date().toISOString() }).eq("user_id", userId),
      admin.from("scripts").update({ author_name: displayName }).eq("author_id", userId),
      admin.from("posts").update({ author_name: displayName }).eq("author_id", userId),
    ]);
    const failed = updates.find((result) => result.error);
    if (failed?.error) {
      return reply({ error: "name_saved_but_content_update_failed", detail: failed.error.message }, 503);
    }

    return reply({ success: true, display_name: displayName });
  } catch {
    return reply({ error: "temporarily_unavailable" }, 503);
  }
});

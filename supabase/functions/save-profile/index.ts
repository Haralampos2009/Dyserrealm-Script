import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ALLOWED_ORIGIN = Deno.env.get("ALLOWED_SITE_ORIGIN") || "https://haralampos2009.github.io";

function response(body: unknown, status = 200, origin = ALLOWED_ORIGIN) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Vary": "Origin",
    },
  });
}

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || ALLOWED_ORIGIN;
  if (origin !== ALLOWED_ORIGIN) return response({ error: "origin_not_allowed" }, 403, ALLOWED_ORIGIN);
  if (req.method === "OPTIONS") return new Response("ok", {
    headers: {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin",
    },
  });
  if (req.method !== "POST") return response({ error: "method_not_allowed" }, 405);

  try {
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token) return response({ error: "login_required" }, 401);

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    if (authError || !authData.user) return response({ error: "invalid_session" }, 401);

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return response({ error: "invalid_request" }, 400);
    }

    const display_name = clean(body.display_name, 40);
    const roblox_username = clean(body.roblox_username, 40);
    const favorite_game = clean(body.favorite_game, 80);
    const games = clean(body.games, 500);
    const bio = clean(body.bio, 500);
    const avatar_url = clean(body.avatar_url, 2048);
    if (display_name.length < 2) return response({ error: "display_name_too_short" }, 400);

    const allowedSocials = ["discord", "youtube", "tiktok", "instagram", "x", "twitch", "github"];
    const social_links: Record<string, string> = {};
    const incomingSocials = body.social_links && typeof body.social_links === "object" && !Array.isArray(body.social_links)
      ? body.social_links : {};
    for (const key of allowedSocials) social_links[key] = clean(incomingSocials[key], 300);

    const row = {
      user_id: authData.user.id,
      display_name,
      roblox_username,
      favorite_game,
      games,
      bio,
      avatar_url,
      social_links,
      updated_at: new Date().toISOString(),
    };

    const { data: saved, error: saveError } = await admin
      .from("realm_profiles")
      .upsert(row, { onConflict: "user_id" })
      .select("user_id,display_name,roblox_username,favorite_game,games,bio,avatar_url,social_links")
      .single();
    if (saveError || !saved || saved.user_id !== authData.user.id) {
      return response({ error: "profile_save_failed" }, 503);
    }

    const { error: metadataError } = await admin.auth.admin.updateUserById(authData.user.id, {
      user_metadata: {
        ...(authData.user.user_metadata || {}),
        display_name,
        roblox_username,
        avatar_url,
      },
    });

    return response({
      success: true,
      profile: saved,
      metadata_synced: !metadataError,
    });
  } catch {
    return response({ error: "temporarily_unavailable" }, 503);
  }
});

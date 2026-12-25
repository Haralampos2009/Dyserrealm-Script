import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ALLOWED_ORIGIN = Deno.env.get("ALLOWED_SITE_ORIGIN") || "https://haralampos2009.github.io";
const MAX_BYTES = 10 * 1024 * 1024;

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type, x-supabase-api-version",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Vary": "Origin",
    },
  });
}

function detectImage(bytes: Uint8Array): { ext: string; type: string } | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    return { ext: "jpg", type: "image/jpeg" };
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47)
    return { ext: "png", type: "image/png" };
  if (bytes.length >= 6) {
    const sig = new TextDecoder().decode(bytes.slice(0, 6));
    if (sig === "GIF87a" || sig === "GIF89a") return { ext: "gif", type: "image/gif" };
  }
  if (bytes.length >= 12 && new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" &&
      new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP")
    return { ext: "webp", type: "image/webp" };
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", {
    headers: {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type, x-supabase-api-version",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin",
    },
  });
  if (req.method !== "POST") return reply({ error: "method_not_allowed" }, 405);
  if ((req.headers.get("origin") || ALLOWED_ORIGIN) !== ALLOWED_ORIGIN)
    return reply({ error: "origin_not_allowed" }, 403);

  try {
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\\s+/i, "");
    if (!token) return reply({ error: "login_required" }, 401);

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    if (authError || !authData.user) return reply({ error: "invalid_session" }, 401);
    const userId = authData.user.id;

    const form = await req.formData();
    const action = String(form.get("action") || "");

    if (action === "upload") {
      const file = form.get("file");
      if (!(file instanceof File)) return reply({ error: "file_required" }, 400);
      if (file.size < 1 || file.size > MAX_BYTES) return reply({ error: "avatar_must_be_10mb_or_smaller" }, 400);

      const bytes = new Uint8Array(await file.arrayBuffer());
      const detected = detectImage(bytes);
      if (!detected) return reply({ error: "unsupported_or_invalid_image" }, 400);

      const path = userId + "/avatar-" + crypto.randomUUID() + "." + detected.ext;
      const { error: uploadError } = await admin.storage.from("profile-avatars").upload(path, bytes, {
        contentType: detected.type,
        cacheControl: "3600",
        upsert: false,
      });
      if (uploadError) return reply({ error: "avatar_upload_failed" }, 503);

      const { data } = admin.storage.from("profile-avatars").getPublicUrl(path);
      if (!data.publicUrl) {
        await admin.storage.from("profile-avatars").remove([path]);
        return reply({ error: "avatar_url_unavailable" }, 503);
      }
      return reply({ success: true, avatar: { path, url: data.publicUrl, content_type: detected.type } });
    }

    if (action === "remove") {
      const raw = String(form.get("path") || "");
      if (!raw || raw.startsWith("/") || raw.includes("..") || !raw.startsWith(userId + "/"))
        return reply({ error: "invalid_avatar_path" }, 400);
      const { error: removeError } = await admin.storage.from("profile-avatars").remove([raw]);
      if (removeError) return reply({ error: "avatar_remove_failed" }, 503);
      return reply({ success: true, removed: true });
    }

    return reply({ error: "invalid_action" }, 400);
  } catch {
    return reply({ error: "temporarily_unavailable" }, 503);
  }
});

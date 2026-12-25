import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SITE_ORIGIN = Deno.env.get("ALLOWED_SITE_ORIGIN") || "https://haralampos2009.github.io";
const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const BUCKET = "script-images";
const MAX_BYTES = 50 * 1024 * 1024;

const corsHeaders = {
  "Access-Control-Allow-Origin": SITE_ORIGIN,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info, x-supabase-api-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

function reply(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" } });
}

function detectFile(bytes: Uint8Array, claimedType: string) {
  const starts = (...values: number[]) => values.every((v, i) => bytes[i] === v);
  const ascii = (start: number, length: number) => String.fromCharCode(...bytes.slice(start, start + length));
  if (starts(0xff, 0xd8, 0xff)) return { type: "image/jpeg", ext: "jpg", kind: "image" };
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return { type: "image/png", ext: "png", kind: "image" };
  if (ascii(0, 6) === "GIF87a" || ascii(0, 6) === "GIF89a") return { type: "image/gif", ext: "gif", kind: "image" };
  if (ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP") return { type: "image/webp", ext: "webp", kind: "image" };
  if (starts(0x1a, 0x45, 0xdf, 0xa3)) return { type: "video/webm", ext: "webm", kind: "video" };
  if (ascii(4, 4) === "ftyp") return { type: "video/mp4", ext: "mp4", kind: "video" };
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
    const user = authData?.user;
    if (authError || !user) return reply({ error: "invalid_session" }, 401);

    const form = await req.formData();
    const action = String(form.get("action") || "upload");

    if (action === "remove") {
      const raw = form.get("paths");
      let paths: unknown;
      try { paths = JSON.parse(String(raw || "[]")); } catch { return reply({ error: "invalid_paths" }, 400); }
      if (!Array.isArray(paths) || paths.length > 6) return reply({ error: "invalid_paths" }, 400);
      const safe = paths.map(String);
      if (safe.some((p) => !p.startsWith(user.id + "/") || p.includes("..") || p.startsWith("/"))) return reply({ error: "invalid_path_owner" }, 403);
      if (safe.length) {
        const { error } = await admin.storage.from(BUCKET).remove(safe);
        if (error) throw error;
      }
      return reply({ success: true, removed: safe.length });
    }

    if (action !== "upload") return reply({ error: "invalid_action" }, 400);
    const file = form.get("file");
    if (!(file instanceof File)) return reply({ error: "file_required" }, 400);
    if (file.size < 12 || file.size > MAX_BYTES) return reply({ error: "file_size_invalid_max_50mb" }, 400);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const detected = detectFile(bytes, file.type);
    if (!detected) return reply({ error: "unsupported_or_invalid_file_signature" }, 415);
    if (detected.kind === "image" && !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(detected.type)) return reply({ error: "unsupported_image_type" }, 415);
    if (detected.kind === "video" && !["video/mp4", "video/webm"].includes(detected.type)) return reply({ error: "unsupported_video_type" }, 415);

    const path = user.id + "/" + crypto.randomUUID() + "." + detected.ext;
    const { error: uploadError } = await admin.storage.from(BUCKET).upload(path, bytes, {
      contentType: detected.type, cacheControl: "3600", upsert: false,
    });
    if (uploadError) throw uploadError;
    const { data } = admin.storage.from(BUCKET).getPublicUrl(path);
    if (!data?.publicUrl) {
      await admin.storage.from(BUCKET).remove([path]);
      return reply({ error: "public_url_unavailable" }, 503);
    }
    return reply({ success: true, media: { url: data.publicUrl, path, media_type: detected.kind, content_type: detected.type, size: file.size } });
  } catch (error) {
    console.error("manage-script-media failed:", error);
    return reply({ error: error instanceof Error ? error.message : "temporarily_unavailable" }, 503);
  }
});

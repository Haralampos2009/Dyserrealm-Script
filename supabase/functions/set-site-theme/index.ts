import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SITE_ORIGIN = Deno.env.get("ALLOWED_SITE_ORIGIN") || "https://haralampos2009.github.io";
const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const allowedThemes = new Set(["default", "halloween", "winter", "summer", "easter", "newyear"]);
const corsHeaders = {
  "Access-Control-Allow-Origin": SITE_ORIGIN,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

function reply(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);
  try {
    const header = req.headers.get("Authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) return reply({ error: "Please log in again." }, 401);
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    const user = authData?.user;
    if (authError || !user) return reply({ error: "Your session is invalid. Log in again." }, 401);

    const role = await admin.from("site_roles").select("role").eq("user_id", user.id).maybeSingle();
    if (role.error) throw role.error;
    if (role.data?.role !== "creator") return reply({ error: "Creator permission required." }, 403);

    const body = await req.json();
    const theme = String(body?.theme || "");
    if (!allowedThemes.has(theme)) return reply({ error: "Invalid seasonal theme." }, 400);

    const saved = await admin.from("site_settings").upsert({
      key: "season_theme",
      value: theme,
      updated_at: new Date().toISOString(),
      updated_by: user.id,
    }, { onConflict: "key" });
    if (saved.error) throw saved.error;
    return reply({ success: true, theme });
  } catch (error) {
    console.error("set-site-theme failed:", error);
    return reply({ error: error instanceof Error ? error.message : "The server could not save the theme." }, 400);
  }
});

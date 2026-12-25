import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SITE_ORIGIN = Deno.env.get("ALLOWED_SITE_ORIGIN") || "https://haralampos2009.github.io";
const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });

const corsHeaders = {
  "Access-Control-Allow-Origin": SITE_ORIGIN,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

function reply(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);

  try {
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!token) return reply({ error: "Please log in again." }, 401);

    const { data: authData, error: authError } = await admin.auth.getUser(token);
    const user = authData?.user;
    if (authError || !user) return reply({ error: "Your session is invalid. Log in again." }, 401);

    const body = await req.json();
    const operation = String(body?.operation || "");
    const scriptId = Number(body?.script_id);

    if (!Number.isSafeInteger(scriptId) || scriptId <= 0) {
      return reply({ error: "Invalid script ID." }, 400);
    }

    if (operation === "add") {
      const script = await admin.from("scripts").select("id").eq("id", scriptId).maybeSingle();
      if (script.error) throw script.error;
      if (!script.data) return reply({ error: "Script not found." }, 404);

      const result = await admin.from("script_favorites").insert({
        user_id: user.id,
        script_id: scriptId,
      });

      // A repeated save is already in the desired state.
      if (result.error && result.error.code !== "23505") throw result.error;
      return reply({ success: true, saved: true });
    }

    if (operation === "remove") {
      const result = await admin.from("script_favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("script_id", scriptId);
      if (result.error) throw result.error;
      return reply({ success: true, saved: false });
    }

    return reply({ error: "Invalid favorite operation." }, 400);
  } catch (error) {
    console.error("manage-favorite failed:", error);
    return reply({ error: error instanceof Error ? error.message : "The server could not update saved scripts." }, 400);
  }
});

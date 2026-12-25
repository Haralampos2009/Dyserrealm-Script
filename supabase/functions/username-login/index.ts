import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SITE_ORIGIN = Deno.env.get("ALLOWED_SITE_ORIGIN") || "https://haralampos2009.github.io";
const corsHeaders = {
  "Access-Control-Allow-Origin": SITE_ORIGIN,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

async function sha256(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);

  try {
    const body = await req.json().catch(() => ({}));
    const cleanUsername = String(body?.username ?? "").trim();
    const password = typeof body?.password === "string" ? body.password : "";
    if (!/^[A-Za-z0-9_]{3,24}$/.test(cleanUsername) || !password || password.length > 128) {
      return json({ error: "Enter your username and password." }, 400);
    }

    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const ipHashSecret = Deno.env.get("IP_HASH_SECRET");
    if (!url || !anonKey || !serviceKey || !ipHashSecret) {
      return json({ error: "Username login is not configured yet." }, 500);
    }

    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

    // Rate-limit both the source IP and the normalized username. Hash subjects
    // before storing them so raw IP addresses/usernames are not written to buckets.
    const ip = req.headers.get("cf-connecting-ip")
      || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
      || "unknown";
    const ipHash = await sha256(ipHashSecret + ":username-login:ip:" + ip);
    const usernameHash = await sha256(ipHashSecret + ":username-login:user:" + cleanUsername.toLowerCase());

    const [ipLimit, usernameLimit] = await Promise.all([
      admin.rpc("consume_key_rate_limit", {
        p_bucket: "username_login_ip_minute",
        p_subject_hash: ipHash,
        p_limit: 60,
        p_window_seconds: 60,
      }),
      admin.rpc("consume_key_rate_limit", {
        p_bucket: "username_login_user_15m",
        p_subject_hash: usernameHash,
        p_limit: 10,
        p_window_seconds: 900,
      }),
    ]);

    if (ipLimit.error || usernameLimit.error) {
      return json({ error: "Login is temporarily unavailable. Please try again later." }, 503);
    }
    if (!ipLimit.data?.[0]?.allowed || !usernameLimit.data?.[0]?.allowed) {
      return json({ error: "Too many login attempts. Please wait before trying again." }, 429);
    }

    const { data: mapping, error: lookupError } = await admin
      .from("username_login_map")
      .select("email")
      .eq("username_normalized", cleanUsername.toLowerCase())
      .maybeSingle();

    // Keep the same public error for unknown usernames and wrong passwords.
    if (lookupError || !mapping?.email) {
      return json({ error: "Username or password is incorrect." }, 401);
    }

    const auth = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await auth.auth.signInWithPassword({ email: mapping.email, password });
    if (error || !data.session) {
      return json({ error: "Username or password is incorrect." }, 401);
    }

    return json({ session: data.session, user: data.user }, 200);
  } catch {
    return json({ error: "Could not sign in. Check the username and password." }, 400);
  }
});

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

const isUuid = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

async function findPair(firstId: string, secondId: string) {
  const { data, error } = await admin.from("realm_friendships")
    .select("id,requester_id,addressee_id,status")
    .or(`and(requester_id.eq.${firstId},addressee_id.eq.${secondId}),and(requester_id.eq.${secondId},addressee_id.eq.${firstId})`)
    .maybeSingle();
  if (error) throw error;
  return data;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);

  const origin = req.headers.get("Origin");
  if (origin && origin !== SITE_ORIGIN) return reply({ error: "Origin is not allowed." }, 403);

  try {
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!token) return reply({ error: "Please log in again." }, 401);

    const { data: authData, error: authError } = await admin.auth.getUser(token);
    const user = authData?.user;
    if (authError || !user) return reply({ error: "Your session is invalid. Log in again." }, 401);

    let body: Record<string, unknown>;
    try {
      const parsed: unknown = await req.json();
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return reply({ error: "Invalid request body." }, 400);
      body = parsed as Record<string, unknown>;
    } catch {
      return reply({ error: "Invalid request body." }, 400);
    }
    const action = String(body?.action || "");

    if (action === "send") {
      const targetId = body?.target_user_id;
      if (!isUuid(targetId)) return reply({ error: "Choose a valid player." }, 400);
      if (targetId === user.id) return reply({ error: "You cannot add yourself as a friend." }, 400);

      const target = await admin.from("realm_profiles").select("user_id").eq("user_id", targetId).maybeSingle();
      if (target.error) throw target.error;
      if (!target.data) return reply({ error: "That public profile could not be found." }, 404);

      const existing = await findPair(user.id, targetId);
      if (existing?.status === "accepted") return reply({ success: true, message: "You are already friends." });
      if (existing?.status === "pending") {
        return reply({
          success: true,
          message: existing.requester_id === user.id ? "Friend request already sent." : "This player already sent you a request.",
          state: existing.requester_id === user.id ? "outgoing" : "incoming",
          request_id: existing.id,
        });
      }

      const { count, error: countError } = await admin.from("realm_friendships")
        .select("id", { count: "exact", head: true })
        .eq("requester_id", user.id)
        .eq("status", "pending");
      if (countError) throw countError;
      if ((count || 0) >= 50) return reply({ error: "You have too many pending requests. Wait for a response before sending more." }, 429);

      const { error: insertError } = await admin.from("realm_friendships").insert({
        requester_id: user.id,
        addressee_id: targetId,
        status: "pending",
      });
      if (insertError?.code === "23505") return reply({ error: "A request or friendship already exists. Refresh the list." }, 409);
      if (insertError) throw insertError;
      return reply({ success: true, state: "outgoing", message: "Friend request sent." });
    }

    if (action === "accept" || action === "decline") {
      const requestId = body?.request_id;
      if (!isUuid(requestId)) return reply({ error: "Choose a valid friend request." }, 400);
      const request = await admin.from("realm_friendships")
        .select("id,addressee_id,status")
        .eq("id", requestId)
        .maybeSingle();
      if (request.error) throw request.error;
      if (!request.data || request.data.addressee_id !== user.id || request.data.status !== "pending") {
        return reply({ error: "That request is no longer available." }, 404);
      }

      if (action === "accept") {
        const { data, error } = await admin.from("realm_friendships")
          .update({ status: "accepted", updated_at: new Date().toISOString() })
          .eq("id", requestId)
          .eq("addressee_id", user.id)
          .eq("status", "pending")
          .select("id")
          .maybeSingle();
        if (error) throw error;
        if (!data) return reply({ error: "That request is no longer available." }, 404);
        return reply({ success: true, message: "Friend request accepted." });
      }

      const { data, error } = await admin.from("realm_friendships")
        .delete()
        .eq("id", requestId)
        .eq("addressee_id", user.id)
        .eq("status", "pending")
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (!data) return reply({ error: "That request is no longer available." }, 404);
      return reply({ success: true, message: "Friend request declined." });
    }

    if (action === "remove") {
      const targetId = body?.target_user_id;
      if (!isUuid(targetId) || targetId === user.id) return reply({ error: "Choose a valid friend." }, 400);
      const friendship = await findPair(user.id, targetId);
      if (!friendship || friendship.status !== "accepted") return reply({ error: "That friendship is no longer available." }, 404);
      const { data, error } = await admin.from("realm_friendships")
        .delete()
        .eq("id", friendship.id)
        .eq("status", "accepted")
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (!data) return reply({ error: "That friendship is no longer available." }, 404);
      return reply({ success: true, message: "Friend removed." });
    }

    return reply({ error: "Invalid friend action." }, 400);
  } catch (error) {
    console.error("manage-friends failed:", error);
    return reply({ error: "The server could not update your friend list. Try again." }, 500);
  }
});

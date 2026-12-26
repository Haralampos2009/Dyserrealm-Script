import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { observeWithGuardian } from "../_shared/guardian-observer.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ALLOWED_ORIGIN = Deno.env.get("ALLOWED_SITE_ORIGIN") || "https://haralampos2009.github.io";
const corsHeaders = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ success: false, error: "Method not allowed." }, 405);

  try {
    const authorization = req.headers.get("Authorization") || "";
    const token = authorization.replace(/^Bearer\s+/i, "");
    if (!token) return json({ success: false, error: "Sign in to publish a post." }, 401);

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    if (authError || !authData.user) return json({ success: false, error: "Your session is invalid. Log in again." }, 401);

    const body = await req.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const content = typeof body.body === "string" ? body.body.trim() : "";
    const category = typeof body.category === "string" ? body.category : "";

    if (title.length < 1 || title.length > 100) return json({ success: false, error: "Title must be between 1 and 100 characters." }, 400);
    if (content.length < 1 || content.length > 8000) return json({ success: false, error: "Post text must be between 1 and 8000 characters." }, 400);
    if (!["Technology", "Guides", "Ideas", "Updates"].includes(category)) return json({ success: false, error: "Choose a valid post category." }, 400);

    const metadata = authData.user.user_metadata || {};
    const authorName = String(metadata.roblox_username || metadata.display_name || metadata.username || authData.user.email?.split("@")[0] || "Realm member").trim().slice(0, 32) || "Realm member";
    const { data, error } = await admin.from("posts").insert({
      title, body: content, category, author_id: authData.user.id, author_name: authorName,
    }).select("id,title,body,category,author_id,author_name,created_at").single();

    if (error) throw error;
    await observeWithGuardian(admin, {
      contentType: "post",
      contentId: data.id,
      authorId: authData.user.id,
      authorName,
      text: `${title}\n${content}`,
    });
    return json({ success: true, post: data });
  } catch (error) {
    console.error("publish-post failed:", error);
    return json({ success: false, error: error instanceof Error ? error.message : "The server could not publish this post." }, 500);
  }
});

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { observeWithGuardian } from "../_shared/guardian-observer.ts";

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
    const commentId = Number(body?.id);

    if (operation === "create") {
      const scriptId = Number(body?.script_id);
      const comment = String(body?.body || "").trim();
      if (!Number.isSafeInteger(scriptId) || scriptId <= 0) return reply({ error: "Invalid script ID." }, 400);
      if (comment.length < 1 || comment.length > 2000) return reply({ error: "Comment must be 1–2000 characters." }, 400);

      const authorName = String(
        user.user_metadata?.username ||
        user.user_metadata?.display_name ||
        user.email?.split("@")[0] ||
        "Realm member"
      ).slice(0, 40);

      const result = await admin.from("script_comments").insert({
        script_id: scriptId,
        user_id: user.id,
        author_name: authorName,
        body: comment,
      }).select("id,script_id,user_id,author_name,body,created_at").single();

      if (result.error) throw result.error;
      await observeWithGuardian(admin, {
        contentType: "comment",
        contentId: result.data.id,
        authorId: user.id,
        authorName,
        text: comment,
      });
      return reply({ success: true, comment: result.data });
    }

    if (operation === "update") {
      const comment = String(body?.body || "").trim();
      if (!Number.isSafeInteger(commentId) || commentId <= 0) return reply({ error: "Invalid comment ID." }, 400);
      if (comment.length < 1 || comment.length > 2000) return reply({ error: "Comment must be 1–2000 characters." }, 400);

      const result = await admin.from("script_comments")
        .update({ body: comment })
        .eq("id", commentId)
        .eq("user_id", user.id)
        .select("id")
        .maybeSingle();

      if (result.error) throw result.error;
      if (!result.data) return reply({ error: "Comment not found, or you are not its author." }, 403);
      return reply({ success: true, updated: true });
    }

    if (operation === "delete") {
      if (!Number.isSafeInteger(commentId) || commentId <= 0) return reply({ error: "Invalid comment ID." }, 400);

      const result = await admin.from("script_comments")
        .delete()
        .eq("id", commentId)
        .eq("user_id", user.id)
        .select("id")
        .maybeSingle();

      if (result.error) throw result.error;
      if (!result.data) return reply({ error: "Comment not found, or you are not its author." }, 403);
      return reply({ success: true, deleted: true });
    }

    return reply({ error: "Invalid comment operation." }, 400);
  } catch (error) {
    console.error("manage-comment failed:", error);
    return reply({ error: error instanceof Error ? error.message : "The server could not process the comment." }, 400);
  }
});

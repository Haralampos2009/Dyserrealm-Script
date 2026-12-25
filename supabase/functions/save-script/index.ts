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

function missingColumn(error: any) {
  const message = String(error?.message || "");
  return /column .* does not exist|could not find the .* column|schema cache/i.test(message);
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

    const operation = body?.operation;

    if (operation === "delete") {
      const id = Number(body?.id);
      if (!Number.isSafeInteger(id) || id <= 0) return reply({ error: "Invalid script ID." }, 400);

      const existing = await admin.from("scripts").select("id,author_id,images").eq("id", id).eq("author_id", user.id).maybeSingle();
      if (existing.error) throw existing.error;
      if (!existing.data) return reply({ error: "Script not found, or you are not its author." }, 403);

      let media: any = existing.data.images;
      if (typeof media === "string") {
        try { media = JSON.parse(media); } catch { media = []; }
      }
      const paths = (Array.isArray(media) ? media : [])
        .map((item: any) => String(item?.path || ""))
        .filter((path: string) => path.startsWith(user.id + "/"));

      const removed = await admin.from("scripts").delete().eq("id", id).eq("author_id", user.id).select("id").maybeSingle();
      if (removed.error) throw removed.error;
      if (!removed.data) return reply({ error: "The script was not deleted. Refresh and try again." }, 409);

      let cleanupFailed = false;
      if (paths.length) {
        const cleanup = await admin.storage.from("script-images").remove(paths);
        cleanupFailed = !!cleanup.error;
        if (cleanup.error) console.error("Script media cleanup failed:", cleanup.error);
      }
      return reply({ success: true, deleted: true, cleanup_failed: cleanupFailed });
    }
    const title = String(body?.title || "").trim();
    const category = String(body?.category || "Other").trim();
    const description = String(body?.description || "").trim();
    const code = String(body?.code || "");
    const price = Number(body?.price ?? 0);
    const priceCurrency = body?.price_currency === "USD" ? "USD" : "Robux";
    const discount = Number(body?.discount_percent ?? 0);

    if (!["create", "update"].includes(operation)) return reply({ error: "Invalid script operation." }, 400);
    if (title.length < 1 || title.length > 100) return reply({ error: "Title must be 1–100 characters." }, 400);
    if (category.length < 1 || category.length > 50) return reply({ error: "Choose a valid category." }, 400);
    if (description.length > 2000) return reply({ error: "Description is too long." }, 400);
    if (code.length > 100000) return reply({ error: "Script code is too long." }, 400);
    if (!Number.isFinite(price) || price < 0 || price > 100000000 || (priceCurrency === "Robux" && !Number.isInteger(price))) {
      return reply({ error: "Enter a valid script price." }, 400);
    }
    if (!Number.isInteger(discount) || discount < 0 || discount > 90) return reply({ error: "Discount must be from 0% to 90%." }, 400);

    const common = {
      title, category, description, code, price,
      price_currency: priceCurrency,
      discount_percent: discount,
    };

    if (operation === "update") {
      const id = Number(body?.id);
      if (!Number.isSafeInteger(id) || id <= 0) return reply({ error: "Invalid script ID." }, 400);
      let updateData: Record<string, unknown> = { ...common };
      let result: any;
      for (let attempt = 0; attempt < 4; attempt++) {
        result = await admin.from("scripts").update(updateData).eq("id", id).eq("author_id", user.id).select("id").maybeSingle();
        if (!result.error || !missingColumn(result.error)) break;
        const message = String(result.error.message || "");
        if (/discount_percent/i.test(message)) delete updateData.discount_percent;
        else if (/price_currency/i.test(message)) delete updateData.price_currency;
        else if (/price/i.test(message)) delete updateData.price;
        else break;
      }
      if (result.error) throw result.error;
      if (!result.data) return reply({ error: "Script not found, or you are not its author." }, 403);
      return reply({ success: true, script: result.data });
    }

    const media = Array.isArray(body?.images) ? body.images : [];
    if (media.length > 6) return reply({ error: "Upload no more than 6 media files." }, 400);
    const safeMedia = [];
    for (const item of media) {
      const path = String(item?.path || "");
      const url = String(item?.url || "");
      const type = item?.media_type === "video" ? "video" : "image";
      if (!path.startsWith(user.id + "/") || !url.startsWith(SUPABASE_URL + "/storage/v1/object/public/script-images/")) {
        return reply({ error: "A media file does not belong to your account." }, 400);
      }
      safeMedia.push({ url, path, media_type: type });
    }

    const base = {
      ...common,
      author_id: user.id,
      author_name: String(user.user_metadata?.username || user.user_metadata?.display_name || user.email?.split("@")[0] || "Realm member").slice(0, 40),
      roblox_username: String(user.user_metadata?.roblox_username || "").slice(0, 40),
    };
    let payload: Record<string, unknown> = { ...base, images: safeMedia };
    let result: any;
    for (let attempt = 0; attempt < 5; attempt++) {
      result = await admin.from("scripts").insert(payload).select("id").single();
      if (!result.error || !missingColumn(result.error)) break;
      const message = String(result.error.message || "");
      if (/discount_percent/i.test(message)) delete payload.discount_percent;
      else if (/images/i.test(message)) throw new Error("The scripts.images column is missing. Run the script image migration in Supabase before publishing scripts with media.");
      else if (/price_currency/i.test(message)) delete payload.price_currency;
      else if (/price/i.test(message)) delete payload.price;
      else break;
    }
    if (result.error) throw result.error;
    return reply({ success: true, script: result.data });
  } catch (error) {
    console.error("save-script failed:", error);
    return reply({ error: error instanceof Error ? error.message : "The server could not save the script." }, 400);
  }
});

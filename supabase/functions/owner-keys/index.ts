import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const OWNER_USER_ID = Deno.env.get("OWNER_USER_ID") || "";
const IP_HASH_SECRET = Deno.env.get("IP_HASH_SECRET") || "";
const cors = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_SITE_ORIGIN") || "https://haralampos2009.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Content-Type": "application/json",
};
function reply(body: unknown, status = 200) { return new Response(JSON.stringify(body), { status, headers: cors }); }

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
        const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token) return reply({ error: "login_required" }, 401);
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });
    const { data: auth, error: authError } = await admin.auth.getUser(token);
    if (authError || !auth.user) return reply({ error: "invalid_session" }, 401);
    if (req.method === "GET" && new URL(req.url).searchParams.get("scope") === "mine") {
      const { data: profile, error: profileError } = await admin.from("realm_profiles")
        .select("roblox_username").eq("user_id", auth.user.id).maybeSingle();
      if (profileError) return reply({ error: "profile_lookup_failed" }, 503);
      const username = String(profile?.roblox_username || "").trim();
      if (!username) return reply({ keys: [], linked: false });
      let robloxId: number | null = null;
      try {
        const response = await fetch("https://users.roblox.com/v1/usernames/users", {
          method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ usernames: [username], excludeBannedUsers: false }),
        });
        if (!response.ok) return reply({ error: "roblox_lookup_failed" }, 502);
        const json = await response.json();
        const found = Array.isArray(json.data) ? json.data.find((p: any) => String(p.name || "").toLowerCase() === username.toLowerCase()) : null;
        if (found && Number.isSafeInteger(found.id) && found.id > 0) robloxId = found.id;
      } catch { return reply({ error: "roblox_lookup_failed" }, 502); }
      if (!robloxId) return reply({ error: "roblox_user_not_found" }, 404);
      const [ordinary, realm] = await Promise.all([
        admin.from("keys").select("id,key,created_at,expires_at,revoked,bound_roblox_id,use_count,last_used_at")
          .eq("bound_roblox_id", robloxId).order("created_at", { ascending: false }).limit(100),
        admin.from("realm_dyser_keys").select("id,key_value,created_at,revoked,bound_roblox_id")
          .eq("bound_roblox_id", robloxId).order("created_at", { ascending: false }).limit(100),
      ]);
      if (ordinary.error || realm.error) return reply({ error: "temporarily_unavailable" }, 503);
      const keys = [
        ...(ordinary.data || []).map((k: any) => ({ ...k, type: "DYSER" })),
        ...(realm.data || []).filter((k: any) => typeof k.key_value === "string" && k.key_value)
          .map((k: any) => ({ ...k, key: k.key_value, expires_at: null, type: "REALMDYSER" })),
      ].sort((a: any, z: any) => new Date(z.created_at).getTime() - new Date(a.created_at).getTime());
      return reply({ keys, linked: true, roblox_username: username });
    }

    let allowed = !!OWNER_USER_ID && auth.user.id === OWNER_USER_ID;
    const { data: roleRows, error: roleError } = await admin.from("site_roles").select("role").eq("user_id", auth.user.id).limit(5);
    if (!roleError && (roleRows || []).some((r: { role?: string }) => ["creator", "admin"].includes(String(r.role || "").toLowerCase()))) allowed = true;
    if (!allowed) return reply({ error: "forbidden" }, 403);

    if (req.method === "GET") {
      const url = new URL(req.url);
      const search = (url.searchParams.get("search") || "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 80);

      // Permanently remove expired temporary DYSER keys when Key Management is opened.
      // Permanent RealmDyser keys are stored separately and are never touched here.
      const { error: cleanupError } = await admin.from("keys").delete().lte("expires_at", new Date().toISOString());
      if (cleanupError) return reply({ error: "expired_key_cleanup_failed" }, 503);

      let query = admin.from("keys").select("id,key,created_at,expires_at,revoked,bound_roblox_id,use_count,last_used_at,created_by_user_id").order("created_at", { ascending: false }).limit(100);
            if (search) query = query.or("key.ilike.%"+search+"%,bound_roblox_id.eq."+(/^\d+$/.test(search) ? search : "0"));
      const { data, error } = await query;
      if (error) return reply({ error: "temporarily_unavailable" }, 503);

      // Keys store the Roblox UserId, not the player's display name.
      // Resolve all IDs in one Roblox API request so the management table
      // can show the actual username instead of "Unknown username".
      const keys = data || [];
      const userIds = [...new Set(keys
        .map((item: { bound_roblox_id?: number | string | null }) => Number(item.bound_roblox_id))
        .filter((id: number) => Number.isSafeInteger(id) && id > 0))];
      const usernameById = new Map<number, string>();
      if (userIds.length) {
        try {
          const robloxResponse = await fetch("https://users.roblox.com/v1/users", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ userIds, excludeBannedUsers: false }),
          });
          if (robloxResponse.ok) {
            const robloxData = await robloxResponse.json();
            for (const player of (Array.isArray(robloxData.data) ? robloxData.data : [])) {
              if (Number.isSafeInteger(player.id) && typeof player.name === "string" && player.name) {
                usernameById.set(player.id, player.name);
              }
            }
          }
        } catch {
          // Fall back to the single-user endpoint below.
        }

        // Fallback: resolve IDs individually if Roblox's batch endpoint rejects
        // the request or omits users. This prevents valid bindings showing as Unknown.
        const missingIds = userIds.filter((id) => !usernameById.has(id));
        for (let i = 0; i < missingIds.length; i += 8) {
          const batch = missingIds.slice(i, i + 8);
          const results = await Promise.all(batch.map(async (id) => {
            try {
              const response = await fetch("https://users.roblox.com/v1/users/" + id);
              if (!response.ok) return null;
              const player = await response.json();
              if (typeof player.name === "string" && player.name) {
                return { id, name: player.name };
              }
            } catch {
              // Preserve the key list if an individual lookup fails.
            }
            return null;
          }));
          for (const player of results) {
            if (player) usernameById.set(player.id, player.name);
          }
        }
      }
      return reply({
        keys: keys.map((item: { bound_roblox_id?: number | string | null }) => ({
          ...item,
          bound_roblox_username: usernameById.get(Number(item.bound_roblox_id)) || null,
        })),
      });
    }

    if (req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      const action = body.action;

      if (["realm_list", "realm_issue", "realm_revoke", "realm_restore", "realm_delete", "realm_transfer"].includes(String(action || ""))) {
        if (!OWNER_USER_ID || auth.user.id !== OWNER_USER_ID) return reply({ error: "forbidden" }, 403);
        if (action === "realm_list") {
          const { data, error } = await admin.from("realm_dyser_keys")
            .select("id,created_at,revoked,bound_roblox_id")
            .order("created_at", { ascending: false })
            .limit(100);
          if (error) return reply({ error: "realm_keys_unavailable" }, 503);
          const keys = data || [];
          const userIds = [...new Set(keys
            .map((item: { bound_roblox_id?: number | string | null }) => Number(item.bound_roblox_id))
            .filter((id: number) => Number.isSafeInteger(id) && id > 0))];
          const playerById = new Map<number, { username: string; displayName: string; createdAt: string | null }>();
          const savePlayer = (player: any) => {
            const id = Number(player?.id);
            if (!Number.isSafeInteger(id) || id <= 0 || typeof player?.name !== "string" || !player.name) return;
            playerById.set(id, {
              username: player.name,
              displayName: typeof player.displayName === "string" && player.displayName ? player.displayName : player.name,
              createdAt: typeof player.created === "string" ? player.created : null,
            });
          };

          // Fetch full Roblox profiles individually. The batch endpoint returns
          // names but does not include the account creation timestamp.
          for (let i = 0; i < userIds.length; i += 5) {
            const batch = userIds.slice(i, i + 5);
            const results = await Promise.all(batch.map(async (id) => {
              try {
                const response = await fetch("https://users.roblox.com/v1/users/" + id);
                if (!response.ok) return null;
                return await response.json();
              } catch {
                return null;
              }
            }));
            for (const player of results) {
              if (player) savePlayer(player);
            }
          }
          // Match linked Roblox usernames to site profiles and read registration
          // dates from Supabase Auth.
          const linkedUsernames = [...new Set([...playerById.values()].map((p) => p.username).filter(Boolean))];
          const siteRegisteredAtByUsername = new Map<string, string>();
          if (linkedUsernames.length) {
            const { data: profiles } = await admin.from("realm_profiles")
              .select("user_id,roblox_username")
              .in("roblox_username", linkedUsernames)
              .limit(500);
            const matchingProfiles = (profiles || []).filter((profile: any) =>
              typeof profile.user_id === "string" && typeof profile.roblox_username === "string"
            );
            for (let i = 0; i < matchingProfiles.length; i += 5) {
              const batch = matchingProfiles.slice(i, i + 5);
              const registrations = await Promise.all(batch.map(async (profile: any) => {
                try {
                  const { data, error } = await admin.auth.admin.getUserById(profile.user_id);
                  if (error || !data?.user?.created_at) return null;
                  return { username: profile.roblox_username.toLowerCase(), createdAt: data.user.created_at };
                } catch {
                  return null;
                }
              }));
              for (const registration of registrations) {
                if (registration) siteRegisteredAtByUsername.set(registration.username, registration.createdAt);
              }
            }
          }
          return reply({
            keys: keys.map((item: { bound_roblox_id?: number | string | null }) => {
              const player = playerById.get(Number(item.bound_roblox_id));
              return {
                ...item,
                bound_roblox_username: player?.username || null,
                bound_roblox_display_name: player?.displayName || null,
                bound_roblox_created_at: player?.createdAt || null,
                website_registered_at: player ? siteRegisteredAtByUsername.get(player.username.toLowerCase()) || null : null,
              };
            }),
          });
        }
        if (action === "realm_issue") {
          const username = String(body.roblox_username || "").trim();
          let robloxId: number | null = null;
          if (username) {
            if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return reply({ error: "bad_request" }, 400);
            try {
              const response = await fetch("https://users.roblox.com/v1/usernames/users", {
                method: "POST", headers: { "content-type": "application/json" },
                body: JSON.stringify({ usernames: [username], excludeBannedUsers: false }),
              });
              if (!response.ok) return reply({ error: "roblox_lookup_failed" }, 502);
              const json = await response.json();
              const found = Array.isArray(json.data) ? json.data.find((p: any) => String(p.name || "").toLowerCase() === username.toLowerCase()) : null;
              if (found && Number.isSafeInteger(found.id) && found.id > 0) robloxId = found.id;
            } catch { return reply({ error: "roblox_lookup_failed" }, 502); }
            if (!robloxId) return reply({ error: "roblox_user_not_found" }, 404);
          }
          const random = crypto.getRandomValues(new Uint8Array(18));
          const suffix = [...random].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
          const key = "RealmDyser-" + suffix;
          const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
          const keyHash = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
          const { error } = await admin.from("realm_dyser_keys").insert({
            key_hash: keyHash, key_value: key, created_by: auth.user.id, bound_roblox_id: robloxId,
          });
          if (error) return reply({ error: "key_creation_failed" }, 503);
          return reply({ success: true, key, roblox_username: username || null, bound_roblox_id: robloxId });
        }
        if (action === "realm_revoke") {
          const id = typeof body.id === "string" ? body.id : "";
          if (!id) return reply({ error: "bad_request" }, 400);
          const { data: updated, error } = await admin.from("realm_dyser_keys")
            .update({ revoked: true })
            .eq("id", id)
            .select("id")
            .maybeSingle();
          if (error) return reply({ error: "realm_key_update_failed" }, 503);
          if (!updated) return reply({ error: "key_not_found" }, 404);
          return reply({ success: true });
        }
        if (["realm_restore", "realm_delete", "realm_transfer"].includes(String(action || ""))) {
          const id = typeof body.id === "string" ? body.id : "";
          if (!id) return reply({ error: "bad_request" }, 400);
          if (action === "realm_delete") {
            const { data: deleted, error } = await admin.from("realm_dyser_keys")
              .delete().eq("id", id).select("id").maybeSingle();
            if (error) return reply({ error: "realm_key_delete_failed" }, 503);
            if (!deleted) return reply({ error: "key_not_found" }, 404);
            return reply({ success: true, deleted: true });
          }
          if (action === "realm_restore") {
            const { data: updated, error } = await admin.from("realm_dyser_keys")
              .update({ revoked: false }).eq("id", id).select("id").maybeSingle();
            if (error) return reply({ error: "realm_key_update_failed" }, 503);
            if (!updated) return reply({ error: "key_not_found" }, 404);
            return reply({ success: true });
          }
          const username = String(body.roblox_username || "").trim();
          if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return reply({ error: "bad_request" }, 400);
          // Roblox account lookup is sufficient; site registration is not required to assign a key.
          let robloxId: number | null = null;
          try {
            const response = await fetch("https://users.roblox.com/v1/usernames/users", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ usernames: [username], excludeBannedUsers: false }),
            });
            if (!response.ok) return reply({ error: "roblox_lookup_failed" }, 502);
            const json = await response.json();
            const found = Array.isArray(json.data) ? json.data[0] : null;
            if (found && Number.isSafeInteger(found.id) && found.id > 0) robloxId = found.id;
          } catch { return reply({ error: "roblox_lookup_failed" }, 502); }
          if (!robloxId) return reply({ error: "roblox_user_not_found" }, 404);
          const { data: updated, error } = await admin.from("realm_dyser_keys")
            .update({ bound_roblox_id: robloxId }).eq("id", id).select("id,bound_roblox_id").maybeSingle();
          if (error) return reply({ error: "realm_key_transfer_failed" }, 503);
          if (!updated) return reply({ error: "key_not_found" }, 404);
          return reply({ success: true, bound_roblox_id: robloxId, roblox_username: username });
        }
      }
      if (action === "issue") {
        const username = String(body.roblox_username || "").trim();
        const duration = String(body.duration || "24h");
        const hours: Record<string, number> = { "1h": 1, "12h": 12, "24h": 24, "7d": 168, "30d": 720 };
        if (!/^[A-Za-z0-9_]{3,20}$/.test(username) || !(duration === "forever" || duration in hours)) return reply({ error: "bad_request" }, 400);
        const { data: profiles, error: profileError } = await admin.from("realm_profiles").select("user_id,roblox_username").ilike("roblox_username", username).limit(2);
        if (profileError) return reply({ error: "profile_lookup_failed" }, 503);
        const profile = (profiles || []).find((p: { roblox_username?: string }) => String(p.roblox_username || "").toLowerCase() === username.toLowerCase());
        if (!profile) return reply({ error: "player_not_registered" }, 404);
        let robloxId: number | null = null;
        try {
          const response = await fetch("https://users.roblox.com/v1/usernames/users", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ usernames: [username], excludeBannedUsers: false }) });
          if (!response.ok) return reply({ error: "roblox_lookup_failed" }, 502);
          const json = await response.json();
          const found = Array.isArray(json.data) ? json.data[0] : null;
          if (found && Number.isSafeInteger(found.id) && found.id > 0) robloxId = found.id;
        } catch { return reply({ error: "roblox_lookup_failed" }, 502); }
        if (!robloxId) return reply({ error: "roblox_user_not_found" }, 404);
        if (!IP_HASH_SECRET) return reply({ error: "server_not_configured" }, 503);
        const expiresAt = duration === "forever" ? "9999-12-31T23:59:59.000Z" : new Date(Date.now() + hours[duration] * 3600000).toISOString();
        const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(IP_HASH_SECRET + ":creator:" + auth.user.id));
        const creatorHash = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
        const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        for (let attempt = 0; attempt < 5; attempt++) {
          const bytes = crypto.getRandomValues(new Uint8Array(12));
          const key = "DYSER-" + Array.from({ length: 3 }, (_, i) => Array.from(bytes.slice(i * 4, i * 4 + 4), b => alphabet[b % alphabet.length]).join("")).join("-");
          const { data: created, error: createError } = await admin.from("keys").insert({ key, expires_at: expiresAt, revoked: false, bound_roblox_id: robloxId, created_by_ip_hash: creatorHash, created_by_user_id: auth.user.id }).select("id,key,created_at,expires_at,revoked,bound_roblox_id,use_count,last_used_at,created_by_user_id").single();
          if (!createError && created) return reply({ success: true, key: created, roblox_username: username });
          if (createError?.code !== "23505") return reply({ error: "key_issue_failed" }, 503);
        }
        return reply({ error: "key_generation_failed" }, 503);
      }

      const id = typeof body.id === "string" ? body.id : "";
      if (!id) return reply({ error: "bad_request" }, 400);
      if (action === "set_expiry") {
        const duration = String(body.duration || "");
        const hours: Record<string, number> = { "1h": 1, "12h": 12, "24h": 24, "7d": 168, "30d": 720 };
        if (duration !== "forever" && !(duration in hours)) return reply({ error: "bad_request" }, 400);
        const expiresAt = duration === "forever" ? "9999-12-31T23:59:59.000Z" : new Date(Date.now() + hours[duration] * 3600000).toISOString();
        const { data: target, error: targetError } = await admin.from("keys").select("id").eq("id", id).maybeSingle();
        if (targetError) return reply({ error: "temporarily_unavailable" }, 503);
        if (!target) return reply({ error: "key_not_found" }, 404);
        const { data: updated, error } = await admin.from("keys").update({ expires_at: expiresAt }).eq("id", id).select("id,expires_at").single();
        if (error || !updated) return reply({ error: "temporarily_unavailable" }, 503);
        return reply({ success: true, key: updated });
      }
      if (action === "delete") {
        const { data: deleted, error } = await admin.from("keys").delete().eq("id", id).select("id").maybeSingle();
        if (error) return reply({ error: "temporarily_unavailable" }, 503);
        if (!deleted) return reply({ error: "key_not_found" }, 404);
        return reply({ success: true, deleted: true });
      }
      if (!["revoke", "reset_binding"].includes(action)) return reply({ error: "bad_request" }, 400);
      const patch = action === "revoke" ? { revoked: true } : { bound_roblox_id: null };
      const { error } = await admin.from("keys").update(patch).eq("id", id);
      if (error) return reply({ error: "temporarily_unavailable" }, 503);
      return reply({ success: true });
    }
    return reply({ error: "method_not_allowed" }, 405);
  } catch {
    return reply({ error: "temporarily_unavailable" }, 503);
  }
});

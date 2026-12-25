-- Move script media writes fully behind the manage-script-media Edge Function.
-- The function uses the service role, so it bypasses these Storage RLS policies.
-- Keep the public SELECT policy so existing script images/videos remain visible.

drop policy if exists "Signed-in users upload own script images" on storage.objects;
drop policy if exists "Users update own script images" on storage.objects;
drop policy if exists "Users delete own script images" on storage.objects;

-- Run after deploying supabase/functions/save-profile.
-- Profile reads remain public; all profile writes now go through the authenticated Edge Function.
alter table public.realm_profiles enable row level security;

drop policy if exists "Users create own profile" on public.realm_profiles;
drop policy if exists "Users update own profile" on public.realm_profiles;

revoke insert, update, delete on public.realm_profiles from anon, authenticated;
grant select on public.realm_profiles to anon, authenticated;

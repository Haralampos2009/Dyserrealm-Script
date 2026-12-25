-- RealmDyser key management: optional Roblox account binding metadata.
-- Run once in Supabase SQL Editor.
alter table public.realm_dyser_keys
  add column if not exists bound_roblox_id bigint null;

create index if not exists realm_dyser_keys_bound_roblox_id_idx
  on public.realm_dyser_keys(bound_roblox_id);

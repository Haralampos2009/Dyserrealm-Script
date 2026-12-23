-- Add public social links to Dyserrealm member profiles.
alter table public.realm_profiles
  add column if not exists social_links jsonb not null default '{}'::jsonb;

notify pgrst, 'reload schema';

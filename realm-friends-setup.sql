-- Dyserrealm Script: authenticated friend requests and accepted friendships.
-- Run once in Supabase SQL Editor before deploying manage-friends.

create table if not exists public.realm_friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users(id) on delete cascade,
  addressee_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint realm_friendships_not_self check (requester_id <> addressee_id)
);

create unique index if not exists realm_friendships_unique_pair
  on public.realm_friendships (
    least(requester_id::text, addressee_id::text),
    greatest(requester_id::text, addressee_id::text)
  );
create index if not exists realm_friendships_requester_status
  on public.realm_friendships (requester_id, status);
create index if not exists realm_friendships_addressee_status
  on public.realm_friendships (addressee_id, status);

alter table public.realm_friendships enable row level security;
drop policy if exists "Participants can view friendship rows" on public.realm_friendships;
create policy "Participants can view friendship rows"
  on public.realm_friendships
  for select
  to authenticated
  using (auth.uid() = requester_id or auth.uid() = addressee_id);

revoke all on public.realm_friendships from anon, authenticated;
grant select on public.realm_friendships to authenticated;
grant all on public.realm_friendships to service_role;

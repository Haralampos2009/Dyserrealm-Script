-- Persistently hide built-in executor directory cards.
-- Public visitors can read the hidden keys; only the manage-executor Edge Function can write them.
create table if not exists public.executor_hidden_defaults (
  entry_key text primary key check (entry_key in (
    'roblox-studio',
    'luau',
    'vscode',
    'powershell',
    'windows-terminal',
    'python',
    'nodejs'
  )),
  hidden_by uuid references auth.users(id) on delete set null,
  hidden_at timestamptz not null default now()
);

alter table public.executor_hidden_defaults enable row level security;

drop policy if exists "Public can read hidden executor defaults" on public.executor_hidden_defaults;
create policy "Public can read hidden executor defaults"
  on public.executor_hidden_defaults
  for select
  to anon, authenticated
  using (true);

grant select on table public.executor_hidden_defaults to anon, authenticated;
revoke insert, update, delete on table public.executor_hidden_defaults from anon, authenticated;

notify pgrst, 'reload schema';

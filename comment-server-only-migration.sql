-- Dyserrealm Script: move comment writes to the manage-comment Edge Function.
-- Public comment reads remain available. The Edge Function uses the service role
-- after validating the caller and checking comment ownership.

revoke insert, update, delete on table public.script_comments from anon, authenticated;

do $$
begin
  if to_regclass('public.script_comments_id_seq') is not null then
    execute 'revoke all on sequence public.script_comments_id_seq from anon, authenticated';
  end if;
end
$$;

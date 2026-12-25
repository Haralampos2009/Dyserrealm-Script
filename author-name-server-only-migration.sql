-- Author names are updated only by the update-author-name Edge Function.
revoke update on table public.scripts from anon, authenticated;
revoke update on table public.posts from anon, authenticated;

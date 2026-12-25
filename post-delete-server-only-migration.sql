-- Post deletion is now performed only by the manage-post Edge Function.
-- The function verifies the authenticated caller has the Creator role.

revoke all on function public.creator_delete_post(bigint) from public, anon, authenticated;
revoke delete on table public.posts from anon, authenticated;
notify pgrst, 'reload schema';

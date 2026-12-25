-- Only the manage-executor Edge Function may delete community directory entries.
-- It verifies the caller's Creator/Admin role before deleting with the service role.
revoke delete on table public.executors from anon, authenticated;
notify pgrst, 'reload schema';

-- Keep executor listings public, but route all new entries through manage-executor.
-- The Edge Function verifies the session and Creator/Admin role on the server.
revoke insert on table public.executors from anon, authenticated;
revoke usage, select on sequence public.executors_id_seq from anon, authenticated;
notify pgrst, 'reload schema';

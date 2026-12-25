-- Role listing and assignment are handled only by the manage-site-role Edge Function.
-- The Edge Function validates the caller's current creator role before every operation.
revoke all on function public.creator_list_site_roles() from public, anon, authenticated;
revoke all on function public.creator_set_site_role(text, text) from public, anon, authenticated;
notify pgrst, 'reload schema';

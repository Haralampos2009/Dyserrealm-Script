-- Keep saved-script reads available to the website, but route changes through manage-favorite.
revoke insert, update, delete on table public.script_favorites from anon, authenticated;

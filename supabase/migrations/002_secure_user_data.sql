-- Fix search_path on functions
ALTER FUNCTION public.handle_new_user() SET search_path = '';
ALTER FUNCTION public.handle_task_completion() SET search_path = '';
ALTER FUNCTION public.handle_updated_at() SET search_path = '';

-- Revoke EXECUTE on SECURITY DEFINER functions from PUBLIC, anon, and authenticated
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated;

REVOKE EXECUTE ON FUNCTION public.handle_task_completion() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_task_completion() FROM anon, authenticated;

REVOKE EXECUTE ON FUNCTION public.handle_updated_at() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_updated_at() FROM anon, authenticated;

-- Drop broad storage SELECT policy
DROP POLICY IF EXISTS "Public Access" ON storage.objects;

-- Revoke SELECT on tables from anon role to prevent exposing GraphQL schema to unauthenticated users
REVOKE SELECT ON public.profiles FROM anon;
REVOKE SELECT ON public.tasks FROM anon;

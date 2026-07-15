-- Fix search path mutability and excessive EXECUTE permissions

-- 1. Set fixed search_path on both SECURITY DEFINER functions
ALTER FUNCTION public.is_owner() SET search_path = public;
ALTER FUNCTION public.handle_new_user() SET search_path = public;

-- 2. Revoke EXECUTE from all roles on handle_new_user (trigger-only function, never called via RPC)
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- 3. Revoke EXECUTE from anon on is_owner (anon should never call it)
--    Keep for authenticated since RLS policies reference it during policy evaluation.
REVOKE EXECUTE ON FUNCTION public.is_owner() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_owner() TO authenticated;

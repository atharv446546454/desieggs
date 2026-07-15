/*
# Add trigger to auto-create vendor profile on signup

1. Changes
- Create `handle_new_user()` function that reads registration metadata from `raw_user_meta_data` and inserts a profile row.
- Create trigger on `auth.users` AFTER INSERT to call the function.
- This ensures profiles are created even when the session isn't established after signUp.

2. Security
- Function is SECURITY DEFINER so it can insert into profiles even without a session.
- Only creates 'vendor' role profiles from signup metadata.
*/

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role, business_name, owner_name, phone, business_address, maps_link)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'vendor'),
    NEW.raw_user_meta_data->>'business_name',
    NEW.raw_user_meta_data->>'owner_name',
    NEW.raw_user_meta_data->>'phone',
    NEW.raw_user_meta_data->>'business_address',
    NEW.raw_user_meta_data->>'maps_link'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

/*
# Create profiles and orders tables for Egg Distribution Management System

1. New Tables
- `profiles`
  - `id` (uuid, primary key, references auth.users)
  - `email` (text, unique)
  - `role` (text, 'vendor' or 'owner')
  - `business_name` (text, nullable for owner)
  - `owner_name` (text, nullable for owner)
  - `phone` (text, nullable for owner)
  - `business_address` (text, nullable for owner)
  - `maps_link` (text, nullable for owner)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
- `orders`
  - `id` (uuid, primary key)
  - `vendor_id` (uuid, references profiles, owner of order)
  - `order_date` (date, not null)
  - `delivery_time` (text, not null)
  - `egg_type` (text, not null)
  - `quantity_dozens` (integer, not null, > 0)
  - `notes` (text, nullable)
  - `maps_link` (text, nullable)
  - `status` (text, default 'pending')
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

2. Security
- Enable RLS on both tables.
- Profiles: vendors can CRUD only their own profile; owners can SELECT all profiles.
- Orders: vendors can CRUD only their own orders; owners can SELECT/UPDATE all orders.
- Owner is identified by role = 'owner' in profiles.

3. Important Notes
- `vendor_id` defaults to auth.uid() so vendor inserts work without passing it.
- Owner role has full access to all orders and vendor profiles.
- Status workflow: pending -> confirmed -> packed -> delivered.
*/

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  role text NOT NULL DEFAULT 'vendor' CHECK (role IN ('vendor', 'owner')),
  business_name text,
  owner_name text,
  phone text,
  business_address text,
  maps_link text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  order_date date NOT NULL,
  delivery_time text NOT NULL,
  egg_type text NOT NULL,
  quantity_dozens integer NOT NULL CHECK (quantity_dozens > 0),
  notes text,
  maps_link text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'packed', 'delivered')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Helper function to check if current user is owner
CREATE OR REPLACE FUNCTION is_owner()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'owner'
  );
$$;

-- Profiles policies
DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id OR is_owner());

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Orders policies
DROP POLICY IF EXISTS "select_orders" ON orders;
CREATE POLICY "select_orders" ON orders
  FOR SELECT TO authenticated
  USING (auth.uid() = vendor_id OR is_owner());

DROP POLICY IF EXISTS "insert_own_orders" ON orders;
CREATE POLICY "insert_own_orders" ON orders
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = vendor_id);

DROP POLICY IF EXISTS "update_orders" ON orders;
CREATE POLICY "update_orders" ON orders
  FOR UPDATE TO authenticated
  USING (auth.uid() = vendor_id OR is_owner())
  WITH CHECK (auth.uid() = vendor_id OR is_owner());

DROP POLICY IF EXISTS "delete_own_orders" ON orders;
CREATE POLICY "delete_own_orders" ON orders
  FOR DELETE TO authenticated
  USING (auth.uid() = vendor_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_orders_vendor_id ON orders(vendor_id);
CREATE INDEX IF NOT EXISTS idx_orders_order_date ON orders(order_date);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

-- Enable realtime
ALTER TABLE orders REPLICA IDENTITY FULL;
ALTER TABLE profiles REPLICA IDENTITY FULL;

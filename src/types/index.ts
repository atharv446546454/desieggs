export type UserRole = "vendor" | "owner";

import type { OrderStatus } from "../constants/orders";

export type { OrderStatus, EggType } from "../constants/orders";

export interface Profile {
  id: string;
  email: string;
  role: UserRole;
  business_name: string | null;
  owner_name: string | null;
  phone: string | null;
  business_address: string | null;
  maps_link: string | null;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  vendor_id: string;
  order_date: string;
  delivery_time: string;
  egg_type: string;
  quantity_dozens: number;
  notes: string | null;
  maps_link: string | null;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
  profiles?: Profile;
}

export interface OrderWithVendor extends Order {
  profiles?: Profile;
}

export type OrderWithProfile = Omit<Order, "profiles"> & {
  profiles: Profile | null;
};

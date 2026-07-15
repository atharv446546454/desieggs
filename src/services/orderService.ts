import { supabase } from "./supabase";
import type { Order, OrderWithProfile } from "../types";

export async function fetchVendorOrders(vendorId: string): Promise<Order[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("vendor_id", vendorId)
    .order("order_date", { ascending: true })
    .order("delivery_time", { ascending: true });

  if (error || !data) return [];
  return data as Order[];
}

export async function fetchAllOrders(): Promise<OrderWithProfile[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*, profiles!orders_vendor_id_fkey(*)")
    .order("order_date", { ascending: true })
    .order("delivery_time", { ascending: true });

  if (error || !data) return [];
  return data as OrderWithProfile[];
}

export async function createOrder(
  input: Pick<Order, "vendor_id" | "order_date" | "delivery_time" | "egg_type" | "quantity_dozens" | "notes" | "maps_link" | "status">
) {
  return supabase.from("orders").insert(input);
}

export async function updateOrder(orderId: string, values: Partial<Order>) {
  return supabase.from("orders").update(values).eq("id", orderId);
}

export async function deleteOrder(orderId: string) {
  return supabase.from("orders").delete().eq("id", orderId);
}

export async function advanceOrderStatus(orderId: string, status: Order["status"]) {
  return supabase.from("orders").update({ status, updated_at: new Date().toISOString() }).eq("id", orderId);
}
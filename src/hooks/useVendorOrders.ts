import { useEffect, useState, useCallback } from "react";
import { fetchVendorOrders, supabase } from "../services";
import type { Order } from "../types";

export function useVendorOrders(vendorId: string | undefined) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    if (!vendorId) return;
    const data = await fetchVendorOrders(vendorId);
    setOrders(data);
    setLoading(false);
  }, [vendorId]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    if (!vendorId) return;
    const channel = supabase
      .channel(`vendor-orders-${vendorId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "orders", filter: `vendor_id=eq.${vendorId}` }, () => {
        fetchOrders();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [vendorId, fetchOrders]);

  return { orders, loading, refetch: fetchOrders };
}

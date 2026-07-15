import { useEffect, useState, useCallback } from "react";
import { fetchVendorProfiles } from "../services";
import type { Profile } from "../types";

export function useVendors() {
  const [vendors, setVendors] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVendors = useCallback(async () => {
    const data = await fetchVendorProfiles();
    setVendors(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  return { vendors, loading, refetch: fetchVendors };
}

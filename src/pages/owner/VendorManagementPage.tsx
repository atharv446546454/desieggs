import { useMemo, useState } from "react";
import { useVendors } from "../../hooks/useVendors";
import { useAllOrders } from "../../hooks/useAllOrders";
import { Card, EmptyState, StatusBadge, Input } from "../../components";
import { todayStr, isToday, formatDate, initials } from "../../utils/helpers";
import type { Profile } from "../../types";
import type { OrderWithProfile } from "../../types";
import { Search, Users, MapPin, Phone, Link2 } from "lucide-react";

export function VendorManagementPage() {
  const { vendors, loading } = useVendors();
  const { orders } = useAllOrders();
  const [search, setSearch] = useState("");

  const vendorOrders = useMemo(() => {
    const map: Record<string, OrderWithProfile[]> = {};
    for (const o of orders) {
      if (!map[o.vendor_id]) map[o.vendor_id] = [];
      map[o.vendor_id].push(o);
    }
    return map;
  }, [orders]);

  const today = todayStr();

  const filtered = useMemo(() => {
    if (!search.trim()) return vendors;
    const q = search.toLowerCase();
    return vendors.filter(v =>
      v.business_name?.toLowerCase().includes(q) ||
      v.owner_name?.toLowerCase().includes(q) ||
      v.phone?.toLowerCase().includes(q) ||
      v.email?.toLowerCase().includes(q)
    );
  }, [vendors, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Vendor Management</h1>
        <p className="text-sm text-slate-500 mt-1">View and manage all registered vendors</p>
      </div>

      <Card className="p-4">
        <Input
          placeholder="Search by business, owner, phone, or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          icon={<Search className="w-4 h-4" />}
        />
      </Card>

      {loading ? (
        <Card className="p-6"><div className="animate-pulse space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-16 bg-slate-200 rounded-lg" />)}</div></Card>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState icon={<Users className="w-8 h-8" />} title={vendors.length === 0 ? "No vendors registered" : "No vendors found"} description={vendors.length === 0 ? "Vendors will appear here once they register." : "Try a different search."} />
        </Card>
      ) : (
        <>
          {/* Desktop table */}
          <Card className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Business</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Owner</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Address</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Maps</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Today</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Next Order</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((vendor) => {
                    const vOrders = vendorOrders[vendor.id] || [];
                    const todaysOrder = vOrders.find((o) => isToday(o.order_date));
                    const nextOrder = vOrders.filter((o) => o.order_date > today).sort((a, b) => a.order_date.localeCompare(b.order_date))[0];
                    return (
                      <tr key={vendor.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                              {initials(vendor.business_name)}
                            </div>
                            <span className="text-sm font-semibold text-slate-900">{vendor.business_name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">{vendor.owner_name}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{vendor.phone}</td>
                        <td className="px-6 py-4 text-sm text-slate-600 max-w-[200px] truncate">{vendor.business_address}</td>
                        <td className="px-6 py-4">
                          {vendor.maps_link ? (
                            <a href={vendor.maps_link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium">
                              <Link2 className="w-3.5 h-3.5" /> Open
                            </a>
                          ) : <span className="text-xs text-slate-400">—</span>}
                        </td>
                        <td className="px-6 py-4">
                          {todaysOrder ? (
                            <div>
                              <p className="text-sm font-medium text-slate-900">{todaysOrder.quantity_dozens} dz</p>
                              <p className="text-xs text-slate-500">{todaysOrder.egg_type}</p>
                            </div>
                          ) : <span className="text-xs text-slate-400">—</span>}
                        </td>
                        <td className="px-6 py-4">
                          {nextOrder ? (
                            <div>
                              <p className="text-sm font-medium text-slate-900">{formatDate(nextOrder.order_date)}</p>
                              <p className="text-xs text-slate-500">{nextOrder.quantity_dozens} dz</p>
                            </div>
                          ) : <span className="text-xs text-slate-400">—</span>}
                        </td>
                        <td className="px-6 py-4">
                          {todaysOrder ? <StatusBadge status={todaysOrder.status} /> : <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-500">Idle</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {filtered.map((vendor) => (
              <VendorCard key={vendor.id} vendor={vendor} vOrders={vendorOrders[vendor.id] || []} today={today} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function VendorCard({ vendor, vOrders, today }: { vendor: Profile; vOrders: OrderWithProfile[]; today: string }) {
  const todaysOrder = vOrders.find((o) => isToday(o.order_date));
  const nextOrder = vOrders.filter((o) => o.order_date > today).sort((a, b) => a.order_date.localeCompare(b.order_date))[0];

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-600">
            {initials(vendor.business_name)}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">{vendor.business_name}</p>
            <p className="text-xs text-slate-500">{vendor.owner_name}</p>
          </div>
        </div>
        {todaysOrder ? <StatusBadge status={todaysOrder.status} /> : <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-500">Idle</span>}
      </div>
      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2 text-slate-600"><Phone className="w-4 h-4 text-slate-400" /> {vendor.phone}</div>
        <div className="flex items-center gap-2 text-slate-600"><MapPin className="w-4 h-4 text-slate-400" /> {vendor.business_address}</div>
        {vendor.maps_link && (
          <a href={vendor.maps_link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-600 font-medium">
            <Link2 className="w-4 h-4" /> Open in Google Maps
          </a>
        )}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <div>
            <p className="text-xs text-slate-400">Today</p>
            <p className="text-sm font-semibold text-slate-900">{todaysOrder ? `${todaysOrder.quantity_dozens} dz` : "—"}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400">Next Order</p>
            <p className="text-sm font-semibold text-slate-900">{nextOrder ? formatDate(nextOrder.order_date) : "—"}</p>
          </div>
        </div>
      </div>
    </Card>
  );
}

import { useState, useMemo } from "react";
import { useAllOrders } from "../../hooks/useAllOrders";
import { advanceOrderStatus } from "../../services";
import { useToast } from "../../contexts/ToastContext";
import { Card, EmptyState, StatusBadge, Input, Select, Button } from "../../components";
import { formatDate, dozensToEggs, initials } from "../../utils/helpers";
import { STATUS_FLOW, STATUS_LABELS } from "../../constants/orders";
import type { OrderWithProfile } from "../../types";
import { Search, Package, ChevronRight, Link2, Clock, Egg, Calendar, X } from "lucide-react";

export function OrderManagementPage() {
  const { orders, loading } = useAllOrders();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [eggTypeFilter, setEggTypeFilter] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (search) {
        const q = search.toLowerCase();
        if (!o.profiles?.business_name?.toLowerCase().includes(q) && !o.profiles?.owner_name?.toLowerCase().includes(q)) return false;
      }
      if (dateFilter && o.order_date !== dateFilter) return false;
      if (statusFilter && o.status !== statusFilter) return false;
      if (eggTypeFilter && o.egg_type !== eggTypeFilter) return false;
      return true;
    });
  }, [orders, search, dateFilter, statusFilter, eggTypeFilter]);

  async function advanceStatus(order: OrderWithProfile) {
    const next = STATUS_FLOW[order.status];
    if (!next) return;
    setUpdatingId(order.id);
    const { error } = await advanceOrderStatus(order.id, next);
    setUpdatingId(null);

    if (error) { toast(error.message, "error"); return; }
    toast(`Order moved to ${STATUS_LABELS[next]}`, "success");
  }

  const hasFilters = search || dateFilter || statusFilter || eggTypeFilter;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Order Management</h1>
        <p className="text-sm text-slate-500 mt-1">Search, filter, and update order statuses</p>
      </div>

      {/* Filters */}
      <Card className="p-4 space-y-3">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Input
            placeholder="Search vendor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<Search className="w-4 h-4" />}
          />
          <Input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            icon={<Calendar className="w-4 h-4" />}
          />
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="packed">Packed</option>
            <option value="delivered">Delivered</option>
          </Select>
          <Select value={eggTypeFilter} onChange={(e) => setEggTypeFilter(e.target.value)}>
            <option value="">All egg types</option>
            <option value="White">White</option>
            <option value="Brown">Brown</option>
            <option value="Organic">Organic</option>
            <option value="Free Range">Free Range</option>
            <option value="Country">Country</option>
          </Select>
        </div>
        {hasFilters && (
          <button
            onClick={() => { setSearch(""); setDateFilter(""); setStatusFilter(""); setEggTypeFilter(""); }}
            className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"
          >
            <X className="w-4 h-4" /> Clear all filters
          </button>
        )}
      </Card>

      {/* Orders */}
      {loading ? (
        <Card className="p-6"><div className="animate-pulse space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-20 bg-slate-200 rounded-lg" />)}</div></Card>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState icon={<Package className="w-8 h-8" />} title={orders.length === 0 ? "No orders yet" : "No orders match your filters"} description={orders.length === 0 ? "Orders will appear here once vendors place them." : "Try adjusting your filters."} />
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <OrderManagementCard
              key={order.id}
              order={order}
              onAdvance={() => advanceStatus(order)}
              updating={updatingId === order.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function OrderManagementCard({ order, onAdvance, updating }: { order: OrderWithProfile; onAdvance: () => void; updating: boolean }) {
  const nextStatus = STATUS_FLOW[order.status];
  const vendor = order.profiles;

  return (
    <Card className="p-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-600 flex-shrink-0">
            {initials(vendor?.business_name)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-semibold text-slate-900">{vendor?.business_name || "Unknown"}</p>
              <StatusBadge status={order.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{vendor?.owner_name} • {vendor?.phone}</p>
            <div className="flex items-center gap-3 mt-2 text-xs text-slate-500 flex-wrap">
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {formatDate(order.order_date)}</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {order.delivery_time}</span>
              <span className="flex items-center gap-1"><Egg className="w-3.5 h-3.5" /> {order.egg_type}</span>
              <span className="font-semibold text-slate-700">{order.quantity_dozens} dz ({dozensToEggs(order.quantity_dozens)} eggs)</span>
            </div>
            {order.notes && <p className="text-xs text-slate-500 mt-2 italic">"{order.notes}"</p>}
            {order.maps_link && (
              <a href={order.maps_link} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium">
                <Link2 className="w-3.5 h-3.5" /> Open in Google Maps
              </a>
            )}
          </div>
        </div>

        {/* Status flow */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {nextStatus ? (
            <Button size="sm" onClick={onAdvance} loading={updating} variant={order.status === "pending" ? "secondary" : "primary"}>
              Mark as {STATUS_LABELS[nextStatus]}
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          ) : (
            <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-semibold bg-emerald-50 text-emerald-700">
              Completed
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}

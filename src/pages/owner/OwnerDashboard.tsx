import { useAllOrders } from "../../hooks/useAllOrders";
import { useVendors } from "../../hooks/useVendors";
import { Card, CardSkeleton, StatusBadge, EmptyState } from "../../components";
import { formatDate, isToday, isTomorrow, dozensToEggs, initials } from "../../utils/helpers";

import { Package, Calendar, Clock, CheckCircle, Users, Egg, ShoppingBag } from "lucide-react";

export function OwnerDashboard() {
  const { orders, loading } = useAllOrders();
  const { vendors, loading: vendorsLoading } = useVendors();

  if (loading || vendorsLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
      </div>
    );
  }

  const todays = orders.filter((o) => isToday(o.order_date));
  const tomorrows = orders.filter((o) => isTomorrow(o.order_date));
  const pending = orders.filter((o) => o.status === "pending");
  const confirmed = orders.filter((o) => o.status === "confirmed");
  const packed = orders.filter((o) => o.status === "packed");
  const delivered = orders.filter((o) => o.status === "delivered");
  const totalDozens = orders.reduce((sum, o) => sum + o.quantity_dozens, 0);
  const totalEggs = dozensToEggs(totalDozens);

  const stats = [
    { label: "Today's Orders", value: todays.length, icon: Clock, color: "bg-amber-50 text-amber-600" },
    { label: "Tomorrow's Orders", value: tomorrows.length, icon: Calendar, color: "bg-blue-50 text-blue-600" },
    { label: "Pending", value: pending.length, icon: Package, color: "bg-violet-50 text-violet-600" },
    { label: "Confirmed", value: confirmed.length, icon: CheckCircle, color: "bg-cyan-50 text-cyan-600" },
    { label: "Packed", value: packed.length, icon: ShoppingBag, color: "bg-indigo-50 text-indigo-600" },
    { label: "Delivered", value: delivered.length, icon: CheckCircle, color: "bg-emerald-50 text-emerald-600" },
    { label: "Total Vendors", value: vendors.length, icon: Users, color: "bg-slate-100 text-slate-600" },
    { label: "Total Dozens", value: totalDozens, icon: Egg, color: "bg-amber-100 text-amber-700" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Overview of all orders and vendors</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-3xl font-bold text-slate-900">{s.value}</p>
              <p className="text-sm text-slate-500 mt-1">{s.label}</p>
            </Card>
          );
        })}
      </div>

      {/* Total eggs highlight */}
      <Card className="p-6 bg-gradient-to-r from-slate-900 to-slate-800 border-0">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400">Total Eggs Calculated</p>
            <p className="text-4xl font-bold text-white mt-1">{totalEggs.toLocaleString()}</p>
            <p className="text-sm text-slate-400 mt-1">{totalDozens} dozens × 12</p>
          </div>
          <div className="w-16 h-16 rounded-2xl bg-amber-500 flex items-center justify-center">
            <Egg className="w-8 h-8 text-white" />
          </div>
        </div>
      </Card>

      {/* Today's orders */}
      <Card>
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">Today's Orders</h3>
          <span className="text-sm text-slate-500">{todays.length} orders</span>
        </div>
        {todays.length === 0 ? (
          <EmptyState icon={<Calendar className="w-8 h-8" />} title="No orders for today" description="Orders scheduled for today will appear here." />
        ) : (
          <div className="divide-y divide-slate-100">
            {todays.map((order) => (
              <div key={order.id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-600">
                    {initials(order.profiles?.business_name)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{order.profiles?.business_name || "Unknown"}</p>
                    <p className="text-xs text-slate-500">{order.egg_type} • {order.quantity_dozens} dz • {order.delivery_time}</p>
                  </div>
                </div>
                <StatusBadge status={order.status} />
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Recent orders */}
      <Card>
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-900">Recent Orders</h3>
        </div>
        {orders.length === 0 ? (
          <EmptyState icon={<ShoppingBag className="w-8 h-8" />} title="No orders yet" description="Orders will appear here once vendors start placing them." />
        ) : (
          <div className="divide-y divide-slate-100">
            {[...orders].reverse().slice(0, 8).map((order) => (
              <div key={order.id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                    <Egg className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{order.profiles?.business_name || "Unknown"}</p>
                    <p className="text-xs text-slate-500">{order.egg_type} • {order.quantity_dozens} dz • {formatDate(order.order_date)}</p>
                  </div>
                </div>
                <StatusBadge status={order.status} />
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

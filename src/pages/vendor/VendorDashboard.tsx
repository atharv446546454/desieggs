import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useVendorOrders } from "../../hooks/useVendorOrders";
import { Card, CardSkeleton, EmptyState, StatusBadge, Button } from "../../components";
import { formatDate, isToday, isFuture, dozensToEggs } from "../../utils/helpers";
import type { Order } from "../../types";
import { Package, Calendar, Clock, CheckCircle, PlusCircle, History, User, ShoppingBag } from "lucide-react";

export function VendorDashboard() {
  const { profile } = useAuth();
  const { orders, loading } = useVendorOrders(profile?.id);

  if (loading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
      </div>
    );
  }

  const upcoming = orders.filter((o) => isFuture(o.order_date));
  const todays = orders.filter((o) => isToday(o.order_date));
  const pending = orders.filter((o) => o.status === "pending");
  const delivered = orders.filter((o) => o.status === "delivered");

  const stats = [
    { label: "Upcoming Orders", value: upcoming.length, icon: Calendar, color: "bg-blue-50 text-blue-600" },
    { label: "Today's Orders", value: todays.length, icon: Clock, color: "bg-amber-50 text-amber-600" },
    { label: "Pending Orders", value: pending.length, icon: Package, color: "bg-violet-50 text-violet-600" },
    { label: "Delivered Orders", value: delivered.length, icon: CheckCircle, color: "bg-emerald-50 text-emerald-600" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Welcome back, {profile?.business_name || "Vendor"}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/vendor/place-order">
            <Button><PlusCircle className="w-4 h-4" /> Place Order</Button>
          </Link>
          <Link to="/vendor/history">
            <Button variant="outline"><History className="w-4 h-4" /> History</Button>
          </Link>
          <Link to="/vendor/profile">
            <Button variant="outline"><User className="w-4 h-4" /> Profile</Button>
          </Link>
        </div>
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

      {/* Recent orders */}
      <Card>
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-900">Recent Orders</h3>
        </div>
        {orders.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag className="w-8 h-8" />}
            title="No orders yet"
            description="Place your first egg order to get started."
            action={<Link to="/vendor/place-order"><Button><PlusCircle className="w-4 h-4" /> Place Order</Button></Link>}
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {orders.slice(0, 6).map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function OrderRow({ order }: { order: Order }) {
  return (
    <div className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
          <Package className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">{order.egg_type} Eggs</p>
          <p className="text-xs text-slate-500">{formatDate(order.order_date)} at {order.delivery_time}</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-semibold text-slate-900">{order.quantity_dozens} dozen</p>
          <p className="text-xs text-slate-500">{dozensToEggs(order.quantity_dozens)} eggs</p>
        </div>
        <StatusBadge status={order.status} />
      </div>
    </div>
  );
}

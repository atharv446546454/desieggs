import { useMemo } from "react";
import { useAllOrders } from "../../hooks/useAllOrders";
import { useVendors } from "../../hooks/useVendors";
import { Card, CardSkeleton, EmptyState, StatusBadge } from "../../components";
import { formatDate, dozensToEggs, todayStr, initials } from "../../utils/helpers";
import { Egg, TrendingUp, Users, ShoppingBag, Award, BarChart3 } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const PIE_COLORS = ["#f59e0b", "#3b82f6", "#8b5cf6", "#10b981"];

export function AnalyticsPage() {
  const { orders, loading } = useAllOrders();
  const { vendors, loading: vendorsLoading } = useVendors();

  const stats = useMemo(() => {
    const today = todayStr();
    const now = new Date();
    const weekAgo = new Date();
    weekAgo.setDate(now.getDate() - 7);
    const monthAgo = new Date();
    monthAgo.setMonth(now.getMonth() - 1);

    const weekStr = weekAgo.toISOString().split("T")[0];
    const monthStr = monthAgo.toISOString().split("T")[0];

    const daily = orders.filter((o) => o.order_date === today).length;
    const weekly = orders.filter((o) => o.order_date >= weekStr).length;
    const monthly = orders.filter((o) => o.order_date >= monthStr).length;
    const totalDozens = orders.reduce((s, o) => s + o.quantity_dozens, 0);
    const totalEggs = dozensToEggs(totalDozens);

    // Most active vendor
    const vendorCounts: Record<string, number> = {};
    for (const o of orders) {
      const name = o.profiles?.business_name || "Unknown";
      vendorCounts[name] = (vendorCounts[name] || 0) + o.quantity_dozens;
    }
    const mostActive = Object.entries(vendorCounts).sort((a, b) => b[1] - a[1])[0];

    return { daily, weekly, monthly, totalDozens, totalEggs, mostActive };
  }, [orders]);

  // Daily chart - last 7 days
  const dailyData = useMemo(() => {
    const days: { date: string; label: string; orders: number; dozens: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const dayOrders = orders.filter((o) => o.order_date === dateStr);
      days.push({
        date: dateStr,
        label: d.toLocaleDateString("en-US", { weekday: "short" }),
        orders: dayOrders.length,
        dozens: dayOrders.reduce((s, o) => s + o.quantity_dozens, 0),
      });
    }
    return days;
  }, [orders]);

  // Status distribution
  const statusData = useMemo(() => {
    const counts: Record<string, number> = { pending: 0, confirmed: 0, packed: 0, delivered: 0 };
    for (const o of orders) counts[o.status]++;
    return [
      { name: "Pending", value: counts.pending },
      { name: "Confirmed", value: counts.confirmed },
      { name: "Packed", value: counts.packed },
      { name: "Delivered", value: counts.delivered },
    ].filter((d) => d.value > 0);
  }, [orders]);

  // Egg type distribution
  const eggTypeData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const o of orders) counts[o.egg_type] = (counts[o.egg_type] || 0) + o.quantity_dozens;
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [orders]);

  if (loading || vendorsLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
          <p className="text-sm text-slate-500 mt-1">Insights and statistics</p>
        </div>
        <Card>
          <EmptyState icon={<BarChart3 className="w-8 h-8" />} title="No data yet" description="Analytics will appear here once orders start coming in." />
        </Card>
      </div>
    );
  }

  const statCards = [
    { label: "Daily Orders", value: stats.daily, icon: ShoppingBag, color: "bg-amber-50 text-amber-600" },
    { label: "Weekly Orders", value: stats.weekly, icon: TrendingUp, color: "bg-blue-50 text-blue-600" },
    { label: "Monthly Orders", value: stats.monthly, icon: BarChart3, color: "bg-violet-50 text-violet-600" },
    { label: "Total Dozens", value: stats.totalDozens, icon: Egg, color: "bg-amber-100 text-amber-700" },
    { label: "Total Eggs", value: stats.totalEggs.toLocaleString(), icon: Egg, color: "bg-emerald-50 text-emerald-600" },
    { label: "Total Vendors", value: vendors.length, icon: Users, color: "bg-slate-100 text-slate-600" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
        <p className="text-sm text-slate-500 mt-1">Insights and statistics</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-sm text-slate-500">{s.label}</p>
              </div>
              <p className="text-3xl font-bold text-slate-900">{s.value}</p>
            </Card>
          );
        })}
      </div>

      {/* Most active vendor */}
      {stats.mostActive && (
        <Card className="p-6 bg-gradient-to-r from-amber-500 to-amber-600 border-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
                <Award className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sm text-amber-100">Most Active Vendor</p>
                <p className="text-2xl font-bold text-white">{stats.mostActive[0]}</p>
                <p className="text-sm text-amber-100">{stats.mostActive[1]} dozens ordered</p>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Daily orders chart */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Last 7 Days</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748b" }} />
              <YAxis tick={{ fontSize: 12, fill: "#64748b" }} allowDecimals={false} />
              <Tooltip
                contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "12px" }}
                formatter={(value) => [`${value}`, "Orders"]}
              />
              <Bar dataKey="orders" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Status distribution */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Order Status Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`}>
                {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "12px" }} />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Egg type distribution */}
        <Card className="p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Egg Type Distribution (Dozens)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={eggTypeData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748b" }} />
              <YAxis tick={{ fontSize: 12, fill: "#64748b" }} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "12px" }} formatter={(v) => [`${v} dozen`, "Dozens"]} />
              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Recent orders */}
      <Card>
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-900">Recent Orders</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {[...orders].reverse().slice(0, 8).map((order) => (
            <div key={order.id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-600">
                  {initials(order.profiles?.business_name)}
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
      </Card>
    </div>
  );
}

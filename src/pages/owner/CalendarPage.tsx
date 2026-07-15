import { useState, useMemo } from "react";
import { useAllOrders } from "../../hooks/useAllOrders";
import { Card, StatusBadge, EmptyState, Modal } from "../../components";
import { formatDate, dozensToEggs, initials } from "../../utils/helpers";
import type { OrderWithProfile } from "../../types";
import { ChevronLeft, ChevronRight, Calendar, Clock, Egg, Link2 } from "lucide-react";

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function CalendarPage() {
  const { orders, loading } = useAllOrders();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const ordersByDate = useMemo(() => {
    const map: Record<string, OrderWithProfile[]> = {};
    for (const order of orders) {
      if (!map[order.order_date]) map[order.order_date] = [];
      map[order.order_date].push(order);
    }
    return map;
  }, [orders]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let d = 1; d <= daysInMonth; d++) days.push(d);
    return days;
  }, [year, month]);

  const todayStr = new Date().toISOString().split("T")[0];

  function prevMonth() {
    setCurrentDate(new Date(year, month - 1, 1));
  }
  function nextMonth() {
    setCurrentDate(new Date(year, month + 1, 1));
  }

  const selectedOrders = selectedDate ? ordersByDate[selectedDate] || [] : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Calendar</h1>
        <p className="text-sm text-slate-500 mt-1">View all scheduled orders by date</p>
      </div>

      <Card className="p-6">
        {/* Calendar header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-900">{MONTH_NAMES[month]} {year}</h2>
          <div className="flex gap-2">
            <button onClick={prevMonth} className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={nextMonth} className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {DAY_NAMES.map((day) => (
            <div key={day} className="text-center text-xs font-semibold text-slate-400 py-2">{day}</div>
          ))}
        </div>

        {/* Calendar grid */}
        {loading ? (
          <div className="grid grid-cols-7 gap-1">{Array.from({ length: 35 }).map((_, i) => <div key={i} className="h-24 bg-slate-50 rounded-lg animate-pulse" />)}</div>
        ) : (
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, i) => {
              if (day === null) return <div key={i} />;
              const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const dayOrders = ordersByDate[dateStr] || [];
              const isToday = dateStr === todayStr;
              const totalDozens = dayOrders.reduce((s, o) => s + o.quantity_dozens, 0);

              return (
                <button
                  key={i}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`h-24 rounded-lg border p-2 text-left transition-all hover:shadow-md hover:border-slate-300 ${
                    isToday ? "border-amber-400 bg-amber-50" : "border-slate-100 bg-white"
                  } ${dayOrders.length > 0 ? "cursor-pointer" : "cursor-default"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-semibold ${isToday ? "text-amber-700" : "text-slate-700"}`}>{day}</span>
                    {dayOrders.length > 0 && (
                      <span className="text-xs font-bold text-white bg-slate-900 rounded-full px-1.5 py-0.5 min-w-[20px] text-center">
                        {dayOrders.length}
                      </span>
                    )}
                  </div>
                  {dayOrders.length > 0 && (
                    <div className="mt-1.5 space-y-0.5">
                      <p className="text-xs text-slate-500 font-medium">{totalDozens} dz</p>
                      <div className="flex gap-0.5 flex-wrap">
                        {dayOrders.slice(0, 3).map((o) => {
                          const color = o.status === "delivered" ? "bg-emerald-400" : o.status === "packed" ? "bg-violet-400" : o.status === "confirmed" ? "bg-blue-400" : "bg-amber-400";
                          return <span key={o.id} className={`w-1.5 h-1.5 rounded-full ${color}`} />;
                        })}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </Card>

      {/* Selected date modal */}
      <Modal open={!!selectedDate} onClose={() => setSelectedDate(null)} title={selectedDate ? formatDate(selectedDate) : ""} size="lg">
        {selectedOrders.length === 0 ? (
          <EmptyState icon={<Calendar className="w-8 h-8" />} title="No orders scheduled" description="There are no orders scheduled for this date." />
        ) : (
          <div className="space-y-3">
            {selectedOrders.map((order) => (
              <div key={order.id} className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-600">
                      {initials(order.profiles?.business_name)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{order.profiles?.business_name || "Unknown"}</p>
                      <p className="text-xs text-slate-500">{order.profiles?.owner_name}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {order.delivery_time}</span>
                        <span className="flex items-center gap-1"><Egg className="w-3.5 h-3.5" /> {order.egg_type}</span>
                        <span className="font-semibold text-slate-700">{order.quantity_dozens} dozen ({dozensToEggs(order.quantity_dozens)} eggs)</span>
                      </div>
                      {order.notes && <p className="text-xs text-slate-500 mt-2 italic">"{order.notes}"</p>}
                      {order.maps_link && (
                        <a href={order.maps_link} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium">
                          <Link2 className="w-3.5 h-3.5" /> Open in Google Maps
                        </a>
                      )}
                    </div>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}

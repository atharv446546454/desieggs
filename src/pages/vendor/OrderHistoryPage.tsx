import { useState, useMemo } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useVendorOrders } from "../../hooks/useVendorOrders";
import { deleteOrder as deleteOrderService, updateOrder } from "../../services";
import { useToast } from "../../contexts/ToastContext";
import { Card, EmptyState, StatusBadge, Button, Input, Select, Modal, Textarea } from "../../components";
import { formatDate, dozensToEggs, todayStr, isFuture, isToday } from "../../utils/helpers";
import { EGG_TYPES } from "../../constants/orders";
import type { Order } from "../../types";
import { ShoppingBag, Pencil, Trash2, Calendar, Clock, Egg, Link2, X } from "lucide-react";

export function OrderHistoryPage() {
  const { profile } = useAuth();
  const { orders, loading, refetch } = useVendorOrders(profile?.id);
  const { toast } = useToast();
  const [searchDate, setSearchDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [editOrder, setEditOrder] = useState<Order | null>(null);
  const [deleteOrder, setDeleteOrder] = useState<Order | null>(null);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (searchDate && o.order_date !== searchDate) return false;
      if (statusFilter && o.status !== statusFilter) return false;
      return true;
    });
  }, [orders, searchDate, statusFilter]);

  async function handleDelete() {
    if (!deleteOrder) return;
    const { error } = await deleteOrderService(deleteOrder.id);
    if (error) {
      toast(error.message, "error");
      return;
    }
    toast("Order deleted", "success");
    setDeleteOrder(null);
    refetch();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Order History</h1>
        <p className="text-sm text-slate-500 mt-1">View and manage all your orders</p>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <Input
            type="date"
            value={searchDate}
            onChange={(e) => setSearchDate(e.target.value)}
            icon={<Calendar className="w-4 h-4" />}
            placeholder="Search by date"
          />
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="packed">Packed</option>
            <option value="delivered">Delivered</option>
          </Select>
        </div>
        {(searchDate || statusFilter) && (
          <button
            onClick={() => { setSearchDate(""); setStatusFilter(""); }}
            className="mt-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"
          >
            <X className="w-4 h-4" /> Clear filters
          </button>
        )}
      </Card>

      {/* Orders */}
      {loading ? (
        <Card className="p-6"><div className="animate-pulse space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-16 bg-slate-200 rounded-lg" />)}</div></Card>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ShoppingBag className="w-8 h-8" />}
            title={orders.length === 0 ? "No orders yet" : "No orders match your filters"}
            description={orders.length === 0 ? "Place your first order to see it here." : "Try adjusting your filters."}
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              canEdit={isFuture(order.order_date) || isToday(order.order_date)}
              onEdit={() => setEditOrder(order)}
              onDelete={() => setDeleteOrder(order)}
            />
          ))}
        </div>
      )}

      {/* Edit modal */}
      {editOrder && (
        <EditOrderModal
          order={editOrder}
          onClose={() => setEditOrder(null)}
          onSaved={() => { setEditOrder(null); refetch(); }}
        />
      )}

      {/* Delete modal */}
      <Modal open={!!deleteOrder} onClose={() => setDeleteOrder(null)} title="Delete Order" size="sm">
        <p className="text-sm text-slate-600 mb-6">
          Are you sure you want to delete this order for {deleteOrder?.quantity_dozens} dozen {deleteOrder?.egg_type} eggs on {deleteOrder ? formatDate(deleteOrder.order_date) : ""}? This action cannot be undone.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={() => setDeleteOrder(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete}><Trash2 className="w-4 h-4" /> Delete</Button>
        </div>
      </Modal>
    </div>
  );
}

function OrderCard({ order, canEdit, onEdit, onDelete }: { order: Order; canEdit: boolean; onEdit: () => void; onDelete: () => void }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0">
            <Egg className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-semibold text-slate-900">{order.egg_type} Eggs</p>
              <StatusBadge status={order.status} />
            </div>
            <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {formatDate(order.order_date)}</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {order.delivery_time}</span>
            </div>
            {order.notes && <p className="text-xs text-slate-500 mt-2 italic">"{order.notes}"</p>}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="text-right">
            <p className="text-lg font-bold text-slate-900">{order.quantity_dozens} dz</p>
            <p className="text-xs text-slate-500">{dozensToEggs(order.quantity_dozens)} eggs</p>
          </div>
          {canEdit && (
            <div className="flex gap-1">
              <button onClick={onEdit} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors">
                <Pencil className="w-4 h-4" />
              </button>
              <button onClick={onDelete} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
      {order.maps_link && (
        <a href={order.maps_link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 font-medium">
          <Link2 className="w-3.5 h-3.5" /> Open delivery location in Google Maps
        </a>
      )}
    </Card>
  );
}

function EditOrderModal({ order, onClose, onSaved }: { order: Order; onClose: () => void; onSaved: () => void }) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    order_date: order.order_date,
    delivery_time: order.delivery_time,
    egg_type: order.egg_type,
    quantity_dozens: String(order.quantity_dozens),
    notes: order.notes || "",
    maps_link: order.maps_link || "",
  });
  const [loading, setLoading] = useState(false);
  const today = todayStr();

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await updateOrder(order.id, {
      order_date: form.order_date,
      delivery_time: form.delivery_time,
      egg_type: form.egg_type,
      quantity_dozens: parseInt(form.quantity_dozens, 10),
      notes: form.notes || null,
      maps_link: form.maps_link || null,
      updated_at: new Date().toISOString(),
    });
    setLoading(false);

    if (error) { toast(error.message, "error"); return; }
    toast("Order updated successfully", "success");
    onSaved();
  }

  return (
    <Modal open onClose={onClose} title="Edit Order">
      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <Input label="Order Date" type="date" min={today} value={form.order_date} onChange={(e) => setForm({ ...form, order_date: e.target.value })} />
          <Input label="Delivery Time" type="time" value={form.delivery_time} onChange={(e) => setForm({ ...form, delivery_time: e.target.value })} />
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <Select label="Egg Type" value={form.egg_type} onChange={(e) => setForm({ ...form, egg_type: e.target.value })}>
            {EGG_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
          <Input label="Quantity (Dozens)" type="number" min="1" value={form.quantity_dozens} onChange={(e) => setForm({ ...form, quantity_dozens: e.target.value })} />
        </div>
        <Input label="Google Maps Link" value={form.maps_link} onChange={(e) => setForm({ ...form, maps_link: e.target.value })} icon={<Link2 className="w-4 h-4" />} />
        <Textarea label="Notes" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        <div className="flex gap-3 justify-end pt-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Save Changes</Button>
        </div>
      </form>
    </Modal>
  );
}

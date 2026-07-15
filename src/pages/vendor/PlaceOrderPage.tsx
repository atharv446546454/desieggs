import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { createOrder } from "../../services";
import { Input, Select, Textarea, Button, Card } from "../../components";
import { EGG_TYPES } from "../../constants/orders";
import { todayStr } from "../../utils/helpers";
import { Calendar, Clock, Egg, ShoppingBag, Link2, Save, ArrowLeft } from "lucide-react";

export function PlaceOrderPage() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const today = todayStr();

  const [form, setForm] = useState({
    order_date: today,
    delivery_time: "09:00",
    egg_type: "White" as string,
    quantity_dozens: "12",
    notes: "",
    maps_link: profile?.maps_link || "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function validate(): Record<string, string> {
    const errs: Record<string, string> = {};
    if (!form.order_date) errs.order_date = "Order date is required";
    else if (form.order_date < today) errs.order_date = "Date cannot be in the past";
    if (!form.delivery_time) errs.delivery_time = "Delivery time is required";
    if (!form.egg_type) errs.egg_type = "Egg type is required";
    const qty = parseInt(form.quantity_dozens, 10);
    if (!form.quantity_dozens || isNaN(qty)) errs.quantity_dozens = "Quantity is required";
    else if (qty <= 0) errs.quantity_dozens = "Quantity must be greater than 0";
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    const { error } = await createOrder({
      vendor_id: profile!.id,
      order_date: form.order_date,
      delivery_time: form.delivery_time,
      egg_type: form.egg_type,
      quantity_dozens: parseInt(form.quantity_dozens, 10),
      notes: form.notes || null,
      maps_link: form.maps_link || null,
      status: "pending",
    });
    setLoading(false);

    if (error) {
      toast(error.message, "error");
      return;
    }

    toast("Order placed successfully!", "success");
    navigate("/vendor");
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <button onClick={() => navigate("/vendor")} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to dashboard
        </button>
        <h1 className="text-2xl font-bold text-slate-900">Place Order</h1>
        <p className="text-sm text-slate-500 mt-1">Submit your egg order in dozens</p>
      </div>

      <Card className="p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="Order Date"
              type="date"
              min={today}
              value={form.order_date}
              onChange={(e) => update("order_date", e.target.value)}
              error={errors.order_date}
              icon={<Calendar className="w-4 h-4" />}
            />
            <Input
              label="Delivery Time"
              type="time"
              value={form.delivery_time}
              onChange={(e) => update("delivery_time", e.target.value)}
              error={errors.delivery_time}
              icon={<Clock className="w-4 h-4" />}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <Select
              label="Egg Type"
              value={form.egg_type}
              onChange={(e) => update("egg_type", e.target.value)}
              error={errors.egg_type}
            >
              {EGG_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
            <Input
              label="Quantity (Dozens)"
              type="number"
              min="1"
              step="1"
              placeholder="12"
              value={form.quantity_dozens}
              onChange={(e) => update("quantity_dozens", e.target.value)}
              error={errors.quantity_dozens}
              icon={<Egg className="w-4 h-4" />}
            />
          </div>

          {/* Quick quantity buttons */}
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5].map((qty) => (
              <button
                key={qty}
                type="button"
                onClick={() => update("quantity_dozens", String(qty))}
                className="px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                {qty} dz
              </button>
            ))}
          </div>

          <Input
            label="Google Maps Link"
            placeholder="https://maps.google.com/..."
            value={form.maps_link}
            onChange={(e) => update("maps_link", e.target.value)}
            icon={<Link2 className="w-4 h-4" />}
          />

          <Textarea
            label="Notes (optional)"
            rows={3}
            placeholder="Any special instructions for delivery..."
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
          />

          {/* Summary */}
          <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 border border-amber-100">
            <ShoppingBag className="w-5 h-5 text-amber-600" />
            <div className="text-sm">
              <span className="font-semibold text-amber-900">Order Summary: </span>
              <span className="text-amber-700">
                {form.quantity_dozens || 0} dozen = {(parseInt(form.quantity_dozens, 10) || 0) * 12} eggs
              </span>
            </div>
          </div>

          <Button type="submit" size="lg" loading={loading} className="w-full">
            <Save className="w-4 h-4" /> Place Order
          </Button>
        </form>
      </Card>
    </div>
  );
}

export type OrderStatus = "pending" | "confirmed" | "packed" | "delivered";
export type EggType = "White" | "Brown" | "Organic" | "Free Range" | "Country";

export const EGG_TYPES: EggType[] = ["White", "Brown", "Organic", "Free Range", "Country"];

export const ORDER_STATUSES: OrderStatus[] = ["pending", "confirmed", "packed", "delivered"];

export const STATUS_FLOW: Record<OrderStatus, OrderStatus | null> = {
  pending: "confirmed",
  confirmed: "packed",
  packed: "delivered",
  delivered: null,
};

export const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-700 border-amber-200",
  confirmed: "bg-blue-100 text-blue-700 border-blue-200",
  packed: "bg-violet-100 text-violet-700 border-violet-200",
  delivered: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

export const STATUS_DOT_CLASSES: Record<OrderStatus, string> = {
  pending: "bg-amber-500",
  confirmed: "bg-blue-500",
  packed: "bg-violet-500",
  delivered: "bg-emerald-500",
};

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  packed: "Packed",
  delivered: "Delivered",
};
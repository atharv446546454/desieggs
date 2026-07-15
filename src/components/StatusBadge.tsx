import type { OrderStatus } from "../types";
import { STATUS_BADGE_CLASSES, STATUS_LABELS, STATUS_DOT_CLASSES } from "../constants/orders";

interface StatusBadgeProps {
  status: OrderStatus;
  size?: "sm" | "md";
}

export function StatusBadge({ status, size = "sm" }: StatusBadgeProps) {
  const padding = size === "md" ? "px-3 py-1 text-sm" : "px-2.5 py-0.5 text-xs";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-semibold border ${padding} ${STATUS_BADGE_CLASSES[status]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT_CLASSES[status]}`} />
      {STATUS_LABELS[status]}
    </span>
  );
}

import type { OrderStatus } from "../types";
import { STATUS_BADGE_CLASSES, STATUS_LABELS } from "../constants/orders";

export function formatDate(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateShort(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function todayStr(): string {
  return new Date().toISOString().split("T")[0];
}

export function isToday(dateStr: string): boolean {
  return dateStr === todayStr();
}

export function isTomorrow(dateStr: string): boolean {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return dateStr === tomorrow.toISOString().split("T")[0];
}

export function isPast(dateStr: string): boolean {
  return dateStr < todayStr();
}

export function isFuture(dateStr: string): boolean {
  return dateStr > todayStr();
}

export function dozensToEggs(dozens: number): number {
  return dozens * 12;
}

export function getBadgeClasses(status: OrderStatus): string {
  return `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${STATUS_BADGE_CLASSES[status]}`;
}

export function getStatusLabel(status: OrderStatus): string {
  return STATUS_LABELS[status];
}

export function initials(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

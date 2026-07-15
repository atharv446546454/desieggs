import { BarChart3, Calendar, History, LayoutDashboard, PlusCircle, User, Users, Package } from "lucide-react";

export const VENDOR_NAV_ITEMS = [
  { to: "/vendor", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/vendor/place-order", label: "Place Order", icon: PlusCircle, end: false },
  { to: "/vendor/history", label: "History", icon: History, end: false },
  { to: "/vendor/profile", label: "Profile", icon: User, end: false },
];

export const OWNER_NAV_ITEMS = [
  { to: "/owner", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/owner/calendar", label: "Calendar", icon: Calendar, end: false },
  { to: "/owner/vendors", label: "Vendors", icon: Users, end: false },
  { to: "/owner/orders", label: "Orders", icon: Package, end: false },
  { to: "/owner/analytics", label: "Analytics", icon: BarChart3, end: false },
];
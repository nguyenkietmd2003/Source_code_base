import { LayoutDashboard, type LucideIcon } from "lucide-react";

export type NavigationItem = {
  href: string;
  labelKey: "dashboard";
  icon: LucideIcon;
};

export const NAVIGATION_ITEMS: readonly NavigationItem[] = [
  { href: "/dashboard", labelKey: "dashboard", icon: LayoutDashboard },
];

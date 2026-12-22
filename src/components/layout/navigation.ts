import {
  CalendarDays,
  CalendarPlus,
  ClipboardList,
  Home,
  Ticket,
  UserRound,
  type LucideIcon,
} from "lucide-react";

export interface SiteNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const PUBLIC_NAV_ITEMS: readonly SiteNavItem[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/events", label: "Upcoming Events", icon: CalendarDays },
];

export const ACCOUNT_NAV_ITEMS: readonly SiteNavItem[] = [
  { href: "/create-event", label: "Create Event", icon: CalendarPlus },
  { href: "/manage-events", label: "Manage Events", icon: ClipboardList },
  { href: "/joined-events", label: "Joined Events", icon: Ticket },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

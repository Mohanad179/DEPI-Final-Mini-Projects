import { LayoutGrid, BedDouble, HeartPulse, Users, ChartLine, Settings } from "lucide-react";

// An array of object that will will be mapped on in the sidebar component, to make it easy to manage later on all screen sizes.
export const navItems = [
  { to: "/", label: "Overview", short: "Overview", icon: LayoutGrid, end: true },
  { to: "/beds", label: "Bed Management", short: "Beds", icon: BedDouble },
  { to: "/cases", label: "Emergency Cases", short: "Cases", icon: HeartPulse },
  { to: "/staff", label: "Medical Staff", short: "Staff", icon: Users },
  { to: "/analytics", label: "Analytics & Reports", short: "Reports", icon: ChartLine },
  { to: "/settings", label: "Settings", short: "Settings", icon: Settings },
];
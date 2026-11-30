import { NavLink, Link } from "react-router-dom";
import { Hospital, ChevronDown, Bell } from "lucide-react";
import { navItems } from "./navitems";

// The settings tab does not appear in the mobile nav, so we filter it and don't include it.
const tabs = navItems.filter((item) => item.to !== "/settings");

export default function MobileNav() {
  return (
    <header className="sticky top-0 z-10 lg:hidden">
      <div className="flex h-16 items-center justify-between bg-navy px-4 text-white md:h-16 md:px-6">
        <div className="flex items-center gap-2">
          <Hospital size={26} className="text-teal" />
          <span className="text-lg font-semibold">MediDash</span>
        </div>

        <button className="hidden items-center gap-1 text-sm md:flex">
          St. Claire Medical Center <ChevronDown size={14} />
        </button>

        <div className="flex items-center gap-4">
          <button className="relative" aria-label="Notifications">
            <Bell size={20} className="text-white/70" />
            <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-danger" />
          </button>
          <Link
            to="/settings"
            className="grid size-9 place-items-center rounded-full bg-white/15 text-xs font-semibold"
          >
            AM
          </Link>
        </div>
      </div>

      <nav className="flex overflow-x-auto border-b border-line bg-white">
        {tabs.map(({ to, label, short, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex-1 whitespace-nowrap border-b-2 px-3 py-3 text-center text-sm ${
                isActive ? "border-teal font-medium text-teal" : "border-transparent text-muted"
              }`
            }
          >
            <span className="md:hidden">{short}</span>
            <span className="hidden md:inline">{label}</span>
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
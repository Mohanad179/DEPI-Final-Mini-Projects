import { NavLink, Link, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { Hospital, ChevronDown, Bell, LogOut } from "lucide-react";
import { navItems } from "./navitems";
import { authContext } from "../components/AuthContext/AuthContext";

export default function MobileNav() {
  const { firstName ,setToken } = useContext(authContext);
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("token");
    setToken(null);
    navigate("/login");
  }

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
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Logout"
            title="Logout"
            className="text-white/70 hover:text-white"
          >
            <LogOut size={20} />
          </button>
          <div
            className="grid size-9 place-items-center rounded-full bg-white/15 text-xs font-semibold"
          >
            {firstName.trim().charAt(0)}
          </div>
        </div>
      </div>

      <nav className="flex overflow-x-auto border-b border-line bg-white">
        {navItems.map(({ to, label, short, end }) => (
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
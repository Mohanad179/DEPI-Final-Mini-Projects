import { useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Hospital, ShieldCheck, ArrowUpRight, LogOut } from "lucide-react";
import { navItems } from "./navitems";
import { authContext } from "../components/AuthContext/AuthContext";

export default function Sidebar() {
  const { firstName, setToken } = useContext(authContext);
  const navigate = useNavigate();

  function handleLogout() {
    setToken(null);
    navigate("/login");
  }

  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-navy text-white lg:flex">
      <div className="flex h-16 items-center gap-2 px-5">
        <Hospital size={28} className="text-teal" />
        <span className="text-xl font-semibold">MediDash</span>
      </div>

      <p className="mb-3 mt-4 px-5 text-[10px] tracking-wider text-white/50">
        HOSPITAL WORKSPACE
      </p>

      <nav className="flex flex-col gap-1 px-2.5">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors 
                ${isActive ? "bg-teal/20 text-white" : "text-white/70 hover:bg-white/5"}`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={18} className={isActive ? "text-teal" : ""} />
                <span className="flex-1">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-3 p-3">
        <div className="rounded-xl bg-white/5 p-4">
          <ShieldCheck size={20} className="mb-3 text-teal" />
          <p className="text-sm font-semibold">Better care, together.</p>
          <p className="mt-1 text-xs text-white/60">
            Care coordination support
          </p>
          <a
            href="#"
            className="mt-2 inline-flex items-center gap-1 text-xs text-teal"
          >
            Contact support <ArrowUpRight size={12} />
          </a>
        </div>

        <div className="flex items-center gap-2 border-t border-white/10 px-1 pt-3">
          <div className="grid size-9 place-items-center rounded-full bg-white/15 text-xs font-semibold">
            {firstName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 leading-tight">
            <p className="text-sm font-medium">{firstName}</p>
            <p className="text-xs text-white/50">Hospital administrator</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm text-white/70 transition-colors hover:bg-white/5 hover:text-white"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

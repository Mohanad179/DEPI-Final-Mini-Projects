import { Hospital, Bell } from "lucide-react";
import { useContext } from "react";
import { authContext } from "../components/AuthContext/AuthContext";

export default function Topbar() {
  const { firstName } = useContext(authContext);

  return (
    <header className="sticky top-0 z-10 hidden h-16 items-center gap-4 border-b border-line bg-white px-6 lg:flex">
      <button className="flex items-center gap-2">
        <Hospital size={20} className="text-teal" />
        <span className="text-sm font-semibold">St. Claire Medical Center</span>
      </button>
      <span className="rounded bg-bg px-2 py-1 text-xs text-muted">
        Main campus
      </span>

      <div className="ml-auto flex items-center gap-5">
        {/* <label className="flex h-10 w-60 items-center gap-2 rounded-lg bg-bg px-3 text-sm text-muted">
          <Search size={16} />
          <input
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted"
            placeholder="Search anything..."
          />
        </label> */}

        <button className="relative" aria-label="Notifications">
          <Bell size={20} className="text-muted" />
          <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-danger" />
        </button>

        <div className="flex items-center gap-2 border-l border-line pl-5">
          <div className="grid size-9 place-items-center rounded-full bg-navy text-xs font-semibold text-white">
            {firstName.charAt(0).toUpperCase()}
          </div>
          <div className="leading-tight">
            <p className="text-sm font-medium">{firstName}</p>
            <p className="text-xs text-muted">Administrator</p>
          </div>
        </div>
      </div>
    </header>
  );
}

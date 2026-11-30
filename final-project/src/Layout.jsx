import Sidebar from "./layouts/Sidebar";
import Topbar from "./layouts/Topbar";
import MobileNav from "./layouts/MobileNav";
import { Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <Topbar />
        <MobileNav />
        <main className="p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
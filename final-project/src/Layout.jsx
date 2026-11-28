import Sidebar from "./layouts/Sidebar";
import { Outlet } from "react-router-dom";
import Topbar from "./layouts/Topbar";

export default function Layout() {
  return (
    <>
      {/* The components are wrapped with a flex div so that the content can be shown at the right of the sidebar not under it  */}
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="min-w-0 flex-1">
            <Topbar/>
          <main className="p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
}

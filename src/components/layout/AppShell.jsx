import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function AppShell() {
  return (
    <div className="min-h-screen p-4 lg:p-6">
      <div className="mx-auto flex max-w-[1600px] gap-6">
        <Sidebar />
        <main className="flex-1 space-y-6 pt-16 lg:pt-0">
          <Topbar />
          <Outlet />
        </main>
      </div>
    </div>
  );
}

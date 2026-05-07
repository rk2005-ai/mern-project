import {
  BookOpen,
  LayoutDashboard,
  Menu,
  Shield,
  Ticket,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { cn } from "../../utils/cn";

const baseNavItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/books", label: "Books", icon: BookOpen },
  { to: "/issues", label: "Issues", icon: Ticket },
];

const adminNavItems = [{ to: "/users", label: "Users", icon: Shield }];

function SidebarContent({ items, onNavigate }) {
  return (
    <div className="glass-panel flex h-full flex-col rounded-[2rem] p-5">
      <div className="grid-lines rounded-[1.75rem] bg-slate-950 px-5 py-6 text-white">
        <p className="text-xs font-bold uppercase tracking-[0.26em] text-white/65">Modern Stack</p>
        <h2 className="display-font mt-3 text-2xl font-semibold">Library OS</h2>
        <p className="mt-3 text-sm leading-6 text-white/72">
          
        </p>
      </div>

      <nav className="mt-6 flex-1 space-y-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition",
                  isActive
                    ? "bg-slate-950 text-white shadow-[0_16px_34px_rgba(15,23,42,0.16)]"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900",
                )
              }
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="rounded-[1.5rem] border border-dashed border-slate-300 p-4 text-sm leading-6 text-slate-500">
        Cleanly manage books, borrowing, overdue fines, and role-based access from one surface.
      </div>
    </div>
  );
}

export default function Sidebar() {
  const { isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const items = isAdmin ? [...baseNavItems, ...adminNavItems] : baseNavItems;

  return (
    <>
      <button
        type="button"
        className="glass-panel fixed left-4 top-4 z-40 rounded-2xl p-3 lg:hidden"
        onClick={() => setOpen(true)}
      >
        <Menu size={18} />
      </button>

      <div className="hidden lg:block lg:w-80">
        <SidebarContent items={items} />
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 bg-slate-950/30 backdrop-blur-sm lg:hidden">
          <div className="absolute left-4 top-4 bottom-4 w-[min(22rem,calc(100%-2rem))]">
            <button
              type="button"
              className="absolute right-4 top-4 z-10 rounded-full border border-white/20 bg-white/10 p-2 text-white"
              onClick={() => setOpen(false)}
            >
              <X size={16} />
            </button>
            <SidebarContent items={items} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
    </>
  );
}

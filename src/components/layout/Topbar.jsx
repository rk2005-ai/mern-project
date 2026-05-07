import { CalendarDays, LogOut } from "lucide-react";
import Button from "../ui/Button";
import { useAuth } from "../../hooks/useAuth";

export default function Topbar() {
  const { user, logout } = useAuth();

  return (
    <header className="glass-panel flex items-center justify-between rounded-[2rem] px-5 py-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-500">Library OS</p>
        <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
          <CalendarDays size={16} />
          <span>{new Intl.DateTimeFormat("en-IN", { dateStyle: "full" }).format(new Date())}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden rounded-2xl bg-slate-950 px-4 py-3 text-right text-white sm:block">
          <p className="text-xs uppercase tracking-[0.2em] text-white/65">{user?.role}</p>
          <p className="mt-1 text-sm font-semibold">{user?.fullName}</p>
        </div>
        <Button variant="ghost" className="gap-2" onClick={logout}>
          <LogOut size={16} />
          Sign out
        </Button>
      </div>
    </header>
  );
}

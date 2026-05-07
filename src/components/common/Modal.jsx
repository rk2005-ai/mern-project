import { X } from "lucide-react";
import { cn } from "../../utils/cn";

export default function Modal({ open, title, subtitle, onClose, children, size = "max-w-2xl" }) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 px-4 py-8 backdrop-blur-sm">
      <div className={cn("glass-panel relative w-full rounded-[2rem] p-6", size)}>
        <button
          type="button"
          className="absolute right-5 top-5 rounded-full border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100"
          onClick={onClose}
        >
          <X size={18} />
        </button>
        <div className="pr-10">
          <h2 className="display-font text-2xl font-semibold text-slate-950">{title}</h2>
          {subtitle ? <p className="mt-2 text-sm text-slate-500">{subtitle}</p> : null}
        </div>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}

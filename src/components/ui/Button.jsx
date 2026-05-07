import { cn } from "../../utils/cn";

const variants = {
  primary:
    "bg-slate-950 text-white shadow-[0_16px_34px_rgba(15,23,42,0.16)] hover:bg-slate-800",
  secondary:
    "bg-teal-600 text-white shadow-[0_16px_34px_rgba(13,148,136,0.22)] hover:bg-teal-500",
  ghost: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
  danger: "bg-orange-600 text-white shadow-[0_16px_34px_rgba(194,65,12,0.22)] hover:bg-orange-500",
};

export default function Button({
  as: Comp = "button",
  type = "button",
  variant = "primary",
  className,
  children,
  disabled,
  ...props
}) {
  return (
    <Comp
      type={Comp === "button" ? type : undefined}
      className={cn(
        "inline-flex items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        className,
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </Comp>
  );
}

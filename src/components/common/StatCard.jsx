export default function StatCard({ label, value, hint, accent = "teal" }) {
  const accentClasses = {
    teal: "from-teal-500/15 to-white",
    orange: "from-orange-500/15 to-white",
    slate: "from-slate-900/10 to-white",
  };

  return (
    <div
      className={`card-hover rounded-[2rem] border border-white/70 bg-gradient-to-br ${accentClasses[accent]} p-5 shadow-[0_22px_50px_rgba(15,23,42,0.08)]`}
    >
      <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-500">{label}</p>
      <p className="display-font mt-4 text-4xl font-semibold text-slate-950">{value}</p>
      <p className="mt-4 text-sm leading-6 text-slate-500">{hint}</p>
    </div>
  );
}

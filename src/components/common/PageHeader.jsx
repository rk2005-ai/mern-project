export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="flex flex-col gap-5 rounded-[2rem] border border-white/60 bg-white/65 p-6 shadow-[0_24px_60px_rgba(15,23,42,0.06)] backdrop-blur md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow ? (
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-teal-700">{eyebrow}</p>
        ) : null}
        <h1 className="display-font mt-3 text-3xl font-semibold text-slate-950">{title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </div>
  );
}

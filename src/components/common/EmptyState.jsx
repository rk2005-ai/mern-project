export default function EmptyState({ title, description, action }) {
  return (
    <div className="glass-panel rounded-3xl p-8 text-center">
      <p className="display-font text-xl font-semibold text-slate-900">{title}</p>
      <p className="mt-3 text-sm leading-6 text-slate-500">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

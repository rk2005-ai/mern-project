export default function Select({ label, error, className = "", children, ...props }) {
  return (
    <label className="block">
      {label ? <span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span> : null}
      <select
        className={`w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100 ${className}`}
        {...props}
      >
        {children}
      </select>
      {error ? <span className="mt-2 block text-xs text-orange-600">{error}</span> : null}
    </label>
  );
}

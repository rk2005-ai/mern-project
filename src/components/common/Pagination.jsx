import Button from "../ui/Button";

export default function Pagination({ page, totalPages, onPageChange }) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-slate-200/80 px-5 py-4 text-sm text-slate-500">
      <p>
        Page <span className="font-semibold text-slate-900">{page + 1}</span> of{" "}
        <span className="font-semibold text-slate-900">{Math.max(totalPages, 1)}</span>
      </p>
      <div className="flex gap-3">
        <Button variant="ghost" onClick={() => onPageChange(page - 1)} disabled={page <= 0}>
          Previous
        </Button>
        <Button
          variant="ghost"
          onClick={() => onPageChange(page + 1)}
          disabled={page + 1 >= totalPages}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

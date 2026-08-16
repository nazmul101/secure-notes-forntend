import Button from './Button';

export default function Pagination({ page, setPage, meta }) {
  if (!meta) return null;
  return (
    <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
      <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
        Previous
      </Button>
      <span className="text-sm text-slate-500">
        Page {meta.page} of {meta.totalPages}
      </span>
      <Button variant="secondary" size="sm" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>
        Next
      </Button>
    </div>
  );
}

export default function EmptyState({ children }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 py-10 text-center text-sm text-slate-500">
      {children}
    </div>
  );
}

export default function Alert({ children, variant = 'error' }) {
  if (!children) return null;
  const styles =
    variant === 'error'
      ? 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200'
      : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200';
  return <p className={`rounded-md px-3 py-2 text-sm ${styles}`}>{children}</p>;
}

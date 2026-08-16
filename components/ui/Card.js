export default function Card({ children, className = '', interactive = false }) {
  return (
    <div
      className={`rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition-shadow duration-150 ${
        interactive ? 'hover:shadow-md hover:border-slate-300' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

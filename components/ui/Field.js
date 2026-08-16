const fieldClass =
  'block w-full rounded-md border-0 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600';

function Label({ children }) {
  if (!children) return null;
  return <label className="mb-1 block text-sm font-medium text-slate-700">{children}</label>;
}

export function Input({ label, className = '', ...props }) {
  return (
    <div>
      <Label>{label}</Label>
      <input className={`${fieldClass} ${className}`} {...props} />
    </div>
  );
}

export function Textarea({ label, className = '', rows = 4, ...props }) {
  return (
    <div>
      <Label>{label}</Label>
      <textarea rows={rows} className={`${fieldClass} resize-y ${className}`} {...props} />
    </div>
  );
}

export function Select({ label, className = '', children, ...props }) {
  return (
    <div>
      <Label>{label}</Label>
      <select className={`${fieldClass} ${className}`} {...props}>
        {children}
      </select>
    </div>
  );
}

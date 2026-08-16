'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { logout } from '../lib/auth';
import { useAuthUser } from '../lib/useAuthState';
import Badge from './ui/Badge';
import Button from './ui/Button';

function NavLink({ href, children }) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link
      href={href}
      className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
        active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
      }`}
    >
      {children}
    </Link>
  );
}

export default function Nav() {
  const router = useRouter();
  const user = useAuthUser();

  function handleLogout() {
    logout();
    router.replace('/login');
  }

  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-1 px-4 py-3 sm:px-6">
        <Link href="/" className="mr-2 text-base font-bold tracking-tight text-slate-900">
          Secure Notes
        </Link>
        <NavLink href="/notes">Notes</NavLink>
        <NavLink href="/posts">Posts</NavLink>
        {user?.role === 'admin' && <NavLink href="/admin">Admin</NavLink>}
        <span className="flex-1" />
        {user ? (
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-600 sm:inline">{user.name}</span>
            <Badge tone="indigo">{user.role}</Badge>
            <Button variant="secondary" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <NavLink href="/login">Login</NavLink>
            <Link href="/register">
              <Button size="sm">Register</Button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}

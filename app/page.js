import Link from 'next/link';
import Button from '../components/ui/Button';

export default function Home() {
  return (
    <div className="flex flex-col items-center gap-6 py-12 text-center">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Secure Notes</h1>
      <p className="max-w-md text-slate-600">
        A small note-taking app with authentication, roles, and public posts — built for a backend interview
        exercise.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link href="/notes">
          <Button>Your notes</Button>
        </Link>
        <Link href="/posts">
          <Button variant="secondary">Public posts</Button>
        </Link>
        <Link href="/login">
          <Button variant="secondary">Login</Button>
        </Link>
        <Link href="/register">
          <Button variant="secondary">Register</Button>
        </Link>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthToken, useAuthUser } from './useAuthState';

export function useRequireAuth({ role } = {}) {
  const router = useRouter();
  const token = useAuthToken();
  const user = useAuthUser();
  // useAuthToken/useAuthUser fall back to a null server snapshot until the client
  // reads localStorage post-hydration; gate on `mounted` so that first null tick
  // doesn't bounce an already-logged-in user to /login on a hard page load.
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Intentional one-time post-hydration flag (not derived state) — the standard fix for the SSR-null race above.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const notLoggedIn = mounted && token === null;
  const wrongRole = mounted && !notLoggedIn && role && (!user || user.role !== role);
  const ready = mounted && !notLoggedIn && !wrongRole;

  useEffect(() => {
    if (!mounted) return;
    if (notLoggedIn) {
      router.replace('/login');
    } else if (wrongRole) {
      router.replace('/notes');
    }
  }, [mounted, notLoggedIn, wrongRole, router]);

  return { ready, user: ready ? user : null };
}

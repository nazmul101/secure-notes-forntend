'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { getToken, getUserRaw, subscribeAuth } from './auth';

function getServerSnapshot() {
  return null;
}

export function useAuthToken() {
  return useSyncExternalStore(subscribeAuth, getToken, getServerSnapshot);
}

export function useAuthUser() {
  const raw = useSyncExternalStore(subscribeAuth, getUserRaw, getServerSnapshot);
  return useMemo(() => (raw ? JSON.parse(raw) : null), [raw]);
}

'use client';

import { useState } from 'react';

const VOTER_KEY = 'picksy_voter_id';

function getOrCreateVoterId(): string {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem(VOTER_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(VOTER_KEY, id);
  }
  return id;
}

/**
 * Returns a stable anonymous voter UUID from localStorage.
 * Created on first call, persists across sessions.
 */
export function useVoterId(): string {
  // Lazy init: runs the factory once on the client, '' during SSR.
  const [voterId] = useState<string>(() => getOrCreateVoterId());
  return voterId;
}

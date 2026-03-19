import { useState } from 'react';
import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchQuestions } from "@/lib/apiClient";
import { useVoterId } from "@/lib/useVoterId";
import type { FilterState } from "@/app/types";

export const PAGE_SIZE = 10;

const SEED_KEY = 'picksy_session_seed';

function getOrCreateSeed(): number {
  if (typeof window === 'undefined') return 0;
  const stored = sessionStorage.getItem(SEED_KEY);
  if (stored) return parseInt(stored, 10);
  const seed = Math.floor(Math.random() * 1_000_000) + 1;
  sessionStorage.setItem(SEED_KEY, String(seed));
  return seed;
}

export const infiniteQuestionsKey = (
  filters: Partial<FilterState>,
  voterId: string,
  seed: number
) => ["questions-infinite", filters, voterId, seed] as const;

export function useQuestionsInfinite(filters: Partial<FilterState> = {}) {
  const voterId = useVoterId();
  const [seed] = useState<number>(() => getOrCreateSeed());

  return useInfiniteQuery({
    queryKey: infiniteQuestionsKey(filters, voterId, seed),
    queryFn: ({ pageParam }) =>
      fetchQuestions({
        ...filters,
        skip: pageParam as number,
        take: PAGE_SIZE,
        voterId: voterId || undefined,
        seed,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < PAGE_SIZE) return undefined;
      return allPages.flat().length;
    },
    // Don't fetch until voterId is resolved (avoids double-fetch)
    enabled: true,
  });
}

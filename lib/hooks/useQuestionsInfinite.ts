import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchQuestions } from "@/lib/apiClient";
import type { FilterState } from "@/app/types";

export const PAGE_SIZE = 10;

export const infiniteQuestionsKey = (filters: Partial<FilterState>) =>
  ["questions-infinite", filters] as const;

export function useQuestionsInfinite(filters: Partial<FilterState> = {}) {
  return useInfiniteQuery({
    queryKey: infiniteQuestionsKey(filters),
    queryFn: ({ pageParam }) =>
      fetchQuestions({ ...filters, skip: pageParam as number, take: PAGE_SIZE }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      // If the last page returned fewer items than PAGE_SIZE, there's no more data
      if (lastPage.length < PAGE_SIZE) return undefined;
      return allPages.flat().length;
    },
  });
}

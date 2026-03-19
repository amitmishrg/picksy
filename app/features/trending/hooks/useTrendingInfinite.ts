import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchTrending } from "@/lib/apiClient";
import type { TrendingFilters } from "@/app/types";

export const TRENDING_PAGE_SIZE = 10;

export const trendingQueryKey = (filters: Partial<TrendingFilters>) =>
  ["trending", filters] as const;

export function useTrendingInfinite(filters: Partial<TrendingFilters> = {}) {
  return useInfiniteQuery({
    queryKey: trendingQueryKey(filters),
    queryFn: ({ pageParam }) =>
      fetchTrending({ ...filters, skip: pageParam as number, take: TRENDING_PAGE_SIZE }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < TRENDING_PAGE_SIZE) return undefined;
      return allPages.flat().length;
    },
  });
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { TrendingFilters, TrendingWindow } from "@/app/types";
import { useTrendingInfinite } from "../hooks";
import { TrendingCard } from "./TrendingCard";
import { TrendingFiltersBar } from "./TrendingFiltersBar";

const VALID_WINDOWS = new Set<TrendingWindow>(["1h", "6h", "24h", "7d"]);

const DEFAULT_FILTERS: TrendingFilters = {
  window: "6h",
  category: null,
  location: null,
};

function filtersFromParams(params: URLSearchParams): TrendingFilters {
  const w = params.get("window") as TrendingWindow;
  return {
    window:   VALID_WINDOWS.has(w) ? w : "6h",
    category: params.get("category") || null,
    location: params.get("location") || null,
  };
}

function filtersToParams(f: TrendingFilters): string {
  const p = new URLSearchParams();
  if (f.window !== "6h") p.set("window",   f.window);
  if (f.category)        p.set("category", f.category);
  if (f.location)        p.set("location", f.location);
  return p.toString();
}

// ── Trending card skeleton ────────────────────────────────────────────────────

function TrendingCardSkeleton({ index }: { index: number }) {
  // Vary line widths slightly so adjacent skeletons don't look identical
  const widths = ['w-4/5', 'w-3/4', 'w-5/6', 'w-2/3', 'w-4/5', 'w-3/5'];
  const widths2 = ['w-1/2', 'w-3/5', 'w-2/5', 'w-1/2', 'w-2/5', 'w-1/3'];
  const metaWidths = ['w-24', 'w-20', 'w-28', 'w-24', 'w-20', 'w-24'];

  return (
    <div className="bg-white/5 border border-white/8 rounded-2xl overflow-hidden">
      {/* Rank + question */}
      <div className="px-4 pt-4 pb-3 flex items-start gap-3">
        <div className="skeleton h-4 w-5 rounded shrink-0 mt-0.5" />
        <div className="flex-1 flex flex-col gap-2">
          <div className={`skeleton h-5 ${widths[index % widths.length]} rounded-md`} />
          <div className={`skeleton h-5 ${widths2[index % widths2.length]} rounded-md`} />
          <div className={`skeleton h-3 ${metaWidths[index % metaWidths.length]} rounded-md mt-0.5`} />
        </div>
      </div>

      {/* Split bar */}
      <div className="px-4 pb-3">
        <div className="skeleton h-14 rounded-xl w-full" />
      </div>

      {/* Footer */}
      <div className="px-4 pb-4 flex items-center gap-2">
        <div className="skeleton h-3 w-3 rounded-full" />
        <div className="skeleton h-3 w-28 rounded-md" />
        <div className="skeleton h-3 w-1 rounded-full opacity-30" />
        <div className="skeleton h-3 w-14 rounded-md" />
      </div>
    </div>
  );
}

export function TrendingPage() {
  const searchParams = useSearchParams();
  const router       = useRouter();

  const [filters, setFiltersState] = useState<TrendingFilters>(() =>
    filtersFromParams(searchParams)
  );

  const setFilters = useCallback(
    (next: TrendingFilters) => {
      setFiltersState(next);
      const qs = filtersToParams(next);
      router.replace(`/trending${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [router]
  );

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useTrendingInfinite(filters);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const items = data?.pages.flat() ?? [];

  // Auto-fetch next page when sentinel enters viewport
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Filters */}
      <div className="shrink-0 px-4 pt-3 pb-2 border-b border-white/6">
        <TrendingFiltersBar filters={filters} onChange={setFilters} />
      </div>

      {/* Scrollable list */}
      <div className="flex-1 overflow-y-auto px-4 pt-3 pb-4">
        {isLoading && (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <TrendingCardSkeleton key={i} index={i} />
            ))}
          </div>
        )}

        {isError && (
          <div className="flex flex-col items-center justify-center gap-3 h-64">
            <span className="text-4xl">😬</span>
            <p className="text-white/40 text-sm">Failed to load trending</p>
          </div>
        )}

        {!isLoading && !isError && items.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-3 h-64">
            <span className="text-4xl">🏜️</span>
            <p className="text-white/40 text-sm text-center">
              No votes in this window yet
            </p>
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="cursor-pointer px-4 py-2 rounded-full bg-white/8 text-white/50 text-xs font-semibold border border-white/10 hover:bg-white/14 transition-colors"
          >
              Reset filters
            </button>
          </div>
        )}

        {items.length > 0 && (
          <div className="flex flex-col gap-3">
            {items.map((item) => (
              <TrendingCard key={`${item.id}-${item.rank}`} item={item} window={filters.window} />
            ))}

            {/* Infinite scroll sentinel */}
            <div ref={sentinelRef} className="py-3 flex justify-center">
              {isFetchingNextPage && (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white/50 rounded-full animate-spin" />
              )}
              {!hasNextPage && items.length > 0 && (
                <p className="text-white/20 text-xs">You&apos;ve seen it all 👀</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

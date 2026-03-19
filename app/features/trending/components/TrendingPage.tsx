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
          <div className="flex flex-col items-center justify-center gap-3 h-64">
            <div className="w-7 h-7 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
            <p className="text-white/30 text-sm">Loading trending…</p>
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

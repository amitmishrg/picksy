"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { FilterState } from "@/app/types";

export const DEFAULT_FILTERS: FilterState = {
  category: null,
  location: null,
  time: "all",
  type: "latest",
};

const VALID_TIMES = new Set<FilterState["time"]>(["today", "week", "all"]);
const VALID_TYPES = new Set<FilterState["type"]>(["latest", "close", "dominant"]);

function filtersFromParams(params: URLSearchParams): FilterState {
  const time = params.get("time") as FilterState["time"];
  const type = params.get("type") as FilterState["type"];
  return {
    category: params.get("category") || null,
    location: params.get("location") || null,
    time:     VALID_TIMES.has(time) ? time : "all",
    type:     VALID_TYPES.has(type) ? type : "latest",
  };
}

function filtersToParams(f: FilterState): string {
  const p = new URLSearchParams();
  if (f.category)          p.set("category", f.category);
  if (f.location)          p.set("location", f.location);
  if (f.time !== "all")    p.set("time",     f.time);
  if (f.type !== "latest") p.set("type",     f.type);
  return p.toString();
}

type FilterContextValue = {
  filters: FilterState;
  setFilters: (filters: FilterState) => void;
  resetFilters: () => void;
};

const FilterContext = createContext<FilterContextValue | null>(null);

export function FilterProvider({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams();
  const router       = useRouter();
  const pathname     = usePathname();

  const [filters, setFiltersState] = useState<FilterState>(() =>
    filtersFromParams(searchParams)
  );

  const setFilters = useCallback(
    (next: FilterState) => {
      setFiltersState(next);
      const qs = filtersToParams(next);
      router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [router, pathname]
  );

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), [setFilters]);

  const value = useMemo(
    () => ({ filters, setFilters, resetFilters }),
    [filters, setFilters, resetFilters]
  );

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>;
}

export function useFilter(): FilterContextValue {
  const ctx = useContext(FilterContext);
  if (!ctx) throw new Error("useFilter must be used within <FilterProvider>");
  return ctx;
}

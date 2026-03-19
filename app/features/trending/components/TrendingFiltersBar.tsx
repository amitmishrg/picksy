"use client";

import type { TrendingFilters, TrendingWindow } from "@/app/types";

const WINDOWS: { id: TrendingWindow; label: string; desc: string }[] = [
  { id: "1h",  label: "1h",  desc: "Exploding right now" },
  { id: "6h",  label: "6h",  desc: "Last 6 hours" },
  { id: "24h", label: "24h", desc: "Today" },
  { id: "7d",  label: "7d",  desc: "This week" },
];

const CATEGORIES = [
  { id: "fun",       label: "Fun 🎮" },
  { id: "food",      label: "Food 🍔" },
  { id: "movies",    label: "Movies 🎬" },
  { id: "sports",    label: "Sports 🏏" },
  { id: "travel",    label: "Travel ✈️" },
  { id: "tech",      label: "Tech 📱" },
  { id: "lifestyle", label: "Lifestyle 💼" },
];

const LOCATIONS = [
  { id: "global",    label: "🌍 Global" },
  { id: "india",     label: "🇮🇳 India" },
  { id: "bangalore", label: "🏙️ Bangalore" },
];

interface Props {
  filters: TrendingFilters;
  onChange: (next: TrendingFilters) => void;
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 border whitespace-nowrap cursor-pointer",
        active
          ? "bg-white text-gray-950 border-white"
          : "bg-white/8 text-white/55 border-white/10 hover:bg-white/14 hover:text-white/80",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

export function TrendingFiltersBar({ filters, onChange }: Props) {
  function patch(partial: Partial<TrendingFilters>) {
    onChange({ ...filters, ...partial });
  }

  return (
    <div className="flex flex-col gap-2 px-4 pb-3">
      {/* Time window */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="shrink-0 text-white/25 text-[11px] font-semibold uppercase tracking-wider w-16">
          Window
        </span>
        {WINDOWS.map((w) => (
          <Chip
            key={w.id}
            active={filters.window === w.id}
            onClick={() => patch({ window: w.id })}
          >
            {w.label}
          </Chip>
        ))}
        {/* live description of selected window */}
        <span className="shrink-0 text-white/20 text-[11px] italic ml-1">
          {WINDOWS.find((w) => w.id === filters.window)?.desc}
        </span>
      </div>

      {/* Category */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="shrink-0 text-white/25 text-[11px] font-semibold uppercase tracking-wider w-16">
          Topic
        </span>
        <Chip
          active={filters.category === null}
          onClick={() => patch({ category: null })}
        >
          All
        </Chip>
        {CATEGORIES.map((c) => (
          <Chip
            key={c.id}
            active={filters.category === c.id}
            onClick={() =>
              patch({ category: filters.category === c.id ? null : c.id })
            }
          >
            {c.label}
          </Chip>
        ))}
      </div>

      {/* Location */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="shrink-0 text-white/25 text-[11px] font-semibold uppercase tracking-wider w-16">
          Place
        </span>
        <Chip
          active={filters.location === null}
          onClick={() => patch({ location: null })}
        >
          Anywhere
        </Chip>
        {LOCATIONS.map((l) => (
          <Chip
            key={l.id}
            active={filters.location === l.id}
            onClick={() =>
              patch({ location: filters.location === l.id ? null : l.id })
            }
          >
            {l.label}
          </Chip>
        ))}
      </div>
    </div>
  );
}

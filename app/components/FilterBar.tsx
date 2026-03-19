'use client';

import { useState } from 'react';
import { useFilter } from '@/app/context';
import type { FilterState } from '@/app/types';

const CATEGORIES = [
  { id: 'fun', label: 'Fun 🎮' },
  { id: 'food', label: 'Food 🍔' },
  { id: 'movies', label: 'Movies 🎬' },
  { id: 'sports', label: 'Sports 🏏' },
  { id: 'travel', label: 'Travel ✈️' },
  { id: 'tech', label: 'Tech 📱' },
  { id: 'lifestyle', label: 'Lifestyle 💼' },
];

const LOCATIONS = [
  { id: 'global', label: '🌍 Global' },
  { id: 'india', label: '🇮🇳 India' },
  { id: 'bangalore', label: '🏙️ Bangalore' },
];

const DATE_OPTIONS = [
  { id: 'all', label: 'All time' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This week' },
];

const INITIAL_VISIBLE = 3;

export function FilterBar() {
  const { filters, setFilters } = useFilter();
  const [showDateMenu, setShowDateMenu] = useState(false);
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const [expanded, setExpanded] = useState(false);

  function patch(partial: Partial<FilterState>) {
    setFilters({ ...filters, ...partial });
  }

  const closeDropdowns = () => {
    setShowDateMenu(false);
    setShowLocationMenu(false);
  };

  const isTrending = filters.type === 'trending';
  const activeDateLabel =
    DATE_OPTIONS.find((d) => d.id === filters.time)?.label ?? 'All time';
  const activeLocationLabel =
    LOCATIONS.find((l) => l.id === filters.location)?.label ?? '📍 Location';

  const visibleCategories = expanded
    ? CATEGORIES
    : CATEGORIES.slice(0, INITIAL_VISIBLE);
  const hiddenCount = CATEGORIES.length - INITIAL_VISIBLE;

  return (
    <div className="relative z-40 bg-gray-950 border-b border-white/6 flex items-center h-[52px]">
      {/* ─── LEFT: scrollable — Trending + categories + more ─── */}
      <div className="flex-1 flex items-center gap-2 pl-4 overflow-x-auto no-scrollbar min-w-0 h-full">
        {/* Trending */}
        <button
          type="button"
          onClick={() => {
            patch({ type: isTrending ? 'latest' : 'trending' });
            closeDropdowns();
          }}
          className={[
            'shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 border whitespace-nowrap',
            isTrending
              ? 'bg-orange-500/20 text-orange-400 border-orange-500/30'
              : 'bg-white/8 text-white/60 border-white/10 hover:bg-white/12',
          ].join(' ')}
        >
          <span>🔥</span>
          <span>Trending</span>
        </button>

        <div className="shrink-0 w-px h-4 bg-white/12 mx-0.5" />

        {/* Category pills */}
        {visibleCategories.map((cat) => (
          <button
            type="button"
            key={cat.id}
            onClick={() => {
              patch({ category: filters.category === cat.id ? null : cat.id });
              closeDropdowns();
            }}
            className={[
              'shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 border whitespace-nowrap',
              filters.category === cat.id
                ? 'bg-white text-gray-950 border-transparent shadow-md'
                : 'bg-white/8 text-white/60 border-white/10 hover:bg-white/12 hover:text-white/80',
            ].join(' ')}
          >
            {cat.label}
          </button>
        ))}

        {/* More / Less */}
        <button
          type="button"
          onClick={() => {
            setExpanded((v) => !v);
            closeDropdowns();
          }}
          className={[
            'shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 border whitespace-nowrap',
            expanded
              ? 'bg-white/15 text-white border-white/20'
              : 'bg-white/8 text-white/50 border-white/10 hover:bg-white/12 hover:text-white/70',
          ].join(' ')}
        >
          {expanded ? (
            <>
              Less <span className="text-[10px]">✕</span>
            </>
          ) : (
            <>+{hiddenCount} more</>
          )}
        </button>
      </div>

      {/* ─── RIGHT: pinned — gradient fade + Date + Location ─── */}
      <div className="shrink-0 flex items-center gap-2 pr-4 h-full relative">
        <div className="pointer-events-none absolute right-full top-0 bottom-0 w-10 bg-linear-to-r from-transparent to-gray-950" />

        {/* Date filter */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowDateMenu((v) => !v);
              setShowLocationMenu(false);
            }}
            className={[
              'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 border whitespace-nowrap',
              showDateMenu || filters.time !== 'all'
                ? 'bg-white text-gray-950 border-transparent'
                : 'bg-white/8 text-white/60 border-white/10 hover:bg-white/12',
            ].join(' ')}
          >
            <span>📅</span>
            <span>{activeDateLabel}</span>
            <span className="text-[10px] opacity-60">▾</span>
          </button>
          {showDateMenu && (
            <div className="absolute top-full right-0 mt-1.5 bg-gray-900 border border-white/10 rounded-xl shadow-2xl p-1 min-w-[130px] z-50">
              {DATE_OPTIONS.map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => {
                    patch({ time: opt.id as FilterState['time'] });
                    setShowDateMenu(false);
                  }}
                  className={[
                    'w-full text-left px-3 py-2 rounded-lg text-xs transition-colors',
                    filters.time === opt.id
                      ? 'text-white font-semibold bg-white/10'
                      : 'text-white/60 hover:bg-white/10 hover:text-white',
                  ].join(' ')}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Location */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowLocationMenu((v) => !v);
              setShowDateMenu(false);
            }}
            className={[
              'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 border whitespace-nowrap',
              showLocationMenu || filters.location !== null
                ? 'bg-white text-gray-950 border-transparent'
                : 'bg-white/8 text-white/70 border-white/10 hover:bg-white/12',
            ].join(' ')}
          >
            <span>{activeLocationLabel}</span>
            <span className="text-[10px] opacity-60">▾</span>
          </button>
          {showLocationMenu && (
            <div className="absolute top-full right-0 mt-1.5 bg-gray-900 border border-white/10 rounded-xl shadow-2xl p-1 min-w-[150px] z-50">
              <button
                type="button"
                onClick={() => {
                  patch({ location: null });
                  setShowLocationMenu(false);
                }}
                className={[
                  'w-full text-left px-3 py-2 rounded-lg text-xs transition-colors',
                  filters.location === null
                    ? 'text-white font-semibold bg-white/10'
                    : 'text-white/60 hover:bg-white/10 hover:text-white',
                ].join(' ')}
              >
                🌐 All locations
              </button>
              {LOCATIONS.map((loc) => (
                <button
                  type="button"
                  key={loc.id}
                  onClick={() => {
                    patch({ location: loc.id });
                    setShowLocationMenu(false);
                  }}
                  className={[
                    'w-full text-left px-3 py-2 rounded-lg text-xs transition-colors',
                    filters.location === loc.id
                      ? 'text-white font-semibold bg-white/10'
                      : 'text-white/60 hover:bg-white/10 hover:text-white',
                  ].join(' ')}
                >
                  {loc.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import type { ApiOption } from '@/app/types';

interface OptionCardProps {
  option: ApiOption;
  side: 'left' | 'right';
  voted: boolean;
  isSelected: boolean;
  onVote: (optionId: number) => void;
}

export function OptionCard({
  option,
  side,
  voted,
  isSelected,
  onVote,
}: OptionCardProps) {
  const [barWidth, setBarWidth] = useState(0);

  useEffect(() => {
    if (voted) {
      const t = setTimeout(() => setBarWidth(option.percentage), 120);
      return () => clearTimeout(t);
    } else {
      setBarWidth(0);
    }
  }, [voted, option.percentage]);

  return (
    <button
      type="button"
      aria-label={`Vote for ${option.optionText}`}
      disabled={voted}
      onClick={() => onVote(option.optionId)}
      className={[
        'relative flex-1 flex items-center justify-center overflow-hidden select-none',
        'border-0 outline-none focus-visible:ring-2 focus-visible:ring-white/50',
        side === 'left' ? 'rounded-l-3xl' : 'rounded-r-3xl',
        !voted ? 'cursor-pointer' : 'cursor-default',
        'transition-all duration-500 ease-out',
        voted && isSelected ? 'flex-[1.12]' : '',
        voted && !isSelected ? 'flex-[0.88]' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Gradient background */}
      <div
        className={`pointer-events-none absolute inset-0 bg-linear-to-br ${option.gradient} transition-all duration-500`}
      />

      {/* Hover shimmer */}
      {!voted && (
        <div className="pointer-events-none absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-200" />
      )}

      {/* Dark overlay for non-selected after vote */}
      {voted && !isSelected && (
        <div className="pointer-events-none absolute inset-0 bg-black/30 transition-all duration-500" />
      )}

      {/* Glow ring for selected */}
      {voted && isSelected && (
        <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/40 transition-all duration-500" />
      )}

      {/* Main content */}
      <div
        className={[
          'pointer-events-none relative z-10 flex flex-col items-center gap-3 px-4 transition-transform duration-300',
          !voted ? 'group-hover:scale-105 active:scale-95' : '',
          voted && isSelected ? 'scale-105' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <span className="text-white text-4xl sm:text-5xl md:text-6xl font-black drop-shadow-lg text-center leading-tight">
          {option.optionText}
        </span>

        {!voted && (
          <span className="text-white/60 text-sm font-medium">
            {side === 'left' ? '← swipe or tap' : 'tap or swipe →'}
          </span>
        )}
      </div>

      {/* Results overlay (shown after vote) */}
      {voted && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end pb-10 px-4 gap-3">
          <span
            className={[
              'text-white font-black drop-shadow-lg transition-all duration-300',
              isSelected ? 'text-6xl sm:text-7xl' : 'text-5xl sm:text-6xl',
            ].join(' ')}
          >
            {option.percentage}%
          </span>

          <div className="w-4/5 h-2 bg-white/20 rounded-full overflow-hidden shadow-inner">
            <div
              className="h-full bg-white rounded-full shadow-sm"
              style={{
                width: `${barWidth}%`,
                transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            />
          </div>

          {isSelected && (
            <span className="text-white/90 text-xs font-bold uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full">
              ✓ Your pick
            </span>
          )}
        </div>
      )}
    </button>
  );
}

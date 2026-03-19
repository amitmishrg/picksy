'use client';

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
  return (
    <button
      type="button"
      aria-label={`Vote for ${option.optionText}`}
      disabled={voted}
      onClick={() => onVote(option.optionId)}
      className={[
        'relative flex items-center justify-center overflow-hidden select-none',
        'border-0 outline-none focus-visible:ring-2 focus-visible:ring-white/50',
        side === 'left' ? 'rounded-l-3xl' : 'rounded-r-3xl',
        !voted ? 'cursor-pointer' : 'cursor-default',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        flex: 'none',
        // Selected → fills everything; unselected → collapses to nothing
        width: !voted ? '50%' : isSelected ? '100%' : '0%',
        // Expo.Out — fast departure, smooth deceleration into final position
        transition: 'width 680ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* Gradient background */}
      <div className={`pointer-events-none absolute inset-0 bg-linear-to-br ${option.gradient}`} />

      {/* Subtle vignette so text always pops */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/30 via-transparent to-transparent" />

      {/* Main content */}
      <div
        className="pointer-events-none relative z-10 flex flex-col items-center gap-3 px-3 sm:px-6 w-full"
        style={{
          transform: voted && isSelected ? 'scale(1.05)' : 'scale(1)',
          // Spring with slight overshoot for the victorious card
          transition: 'transform 600ms cubic-bezier(0.34, 1.4, 0.64, 1)',
        }}
      >
        <span className="text-white text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-black drop-shadow-lg text-center leading-tight wrap-break-word w-full">
          {option.optionText}
        </span>

        {!voted && (
          <span className="text-white/60 text-xs sm:text-sm font-medium">
            {side === 'left' ? '← swipe or tap' : 'tap or swipe →'}
          </span>
        )}

        {voted && isSelected && (
          <span className="animate-badge-in text-white/90 text-xs font-bold uppercase tracking-widest bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full border border-white/20">
            ✓ Your pick
          </span>
        )}
      </div>
    </button>
  );
}

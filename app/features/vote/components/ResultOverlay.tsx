'use client';

import { useEffect, useState } from 'react';
import type { ApiOption } from '@/app/types';

interface ResultOverlayProps {
  selectedOption: ApiOption;
  options: [ApiOption, ApiOption];
  onNext: () => void;
  isLastQuestion: boolean;
  isLoadingNext?: boolean;
  /** Override the button label — defaults to "Next question →" or "All done 🎉" */
  nextLabel?: string;
}

export function ResultOverlay({
  selectedOption,
  options,
  onNext,
  isLastQuestion,
  isLoadingNext = false,
  nextLabel,
}: ResultOverlayProps) {
  const [optA, optB] = options;
  const majority = selectedOption.percentage >= 50;

  // Animate the split bar — delay so it starts after the overlay is mostly visible
  const [splitWidth, setSplitWidth] = useState(50);
  useEffect(() => {
    const t = setTimeout(() => setSplitWidth(optA.percentage), 280);
    return () => clearTimeout(t);
  }, [optA.percentage]);

  return (
    <div className="absolute inset-x-0 bottom-0 z-30 animate-result-in flex justify-center">
      <div className="w-full max-w-[480px] bg-[#0d0d14] border border-b-0 border-white/8 rounded-t-3xl shadow-[0_-32px_80px_rgba(0,0,0,0.4)] backdrop-blur-2xl flex flex-col">
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-8 h-[3px] bg-white/15 rounded-full" />
        </div>

        {/* Header row — fades in slightly after overlay arrives */}
        <div
          className="px-5 pt-2 pb-4 flex items-center justify-between animate-fade-up"
          style={{ animationDelay: '100ms' }}
        >
          <div>
            <p className="text-white/40 text-[11px] font-semibold uppercase tracking-widest mb-0.5">
              Results
            </p>
            <p className="text-white font-bold text-base leading-snug">
              {majority ? (
                <>
                  <span className="text-emerald-400">
                    {selectedOption.percentage}%
                  </span>{' '}
                  of people agree with you
                </>
              ) : (
                <>
                  You&apos;re in the <span className="text-amber-400">minority</span>{' '}
                  — {selectedOption.percentage}% agree
                </>
              )}
            </p>
          </div>
          <span className="text-2xl">{majority ? '🤝' : '🔥'}</span>
        </div>

        {/* Vote split bar — fades in a beat after the header */}
        <div
          className="px-5 pb-4 animate-fade-up"
          style={{ animationDelay: '180ms' }}
        >
          <div className="relative h-10 rounded-2xl overflow-hidden bg-black/20 border border-white/10">
            {/* Left fill */}
            <div
              className={`absolute inset-y-0 left-0 bg-linear-to-r ${optA.gradient} opacity-80`}
              style={{
                width: `${splitWidth}%`,
                transition: 'width 900ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
            {/* Right fill */}
            <div
              className={`absolute inset-y-0 right-0 bg-linear-to-l ${optB.gradient} opacity-80`}
              style={{
                width: `${100 - splitWidth}%`,
                transition: 'width 900ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />

            {/* Divider line */}
            <div
              className="absolute top-0 bottom-0 w-px bg-[#0d0d14]/80 z-10"
              style={{
                left: `${splitWidth}%`,
                transition: 'left 900ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />

            {/* Labels */}
            <div className="absolute inset-0 z-20 flex items-center justify-between px-3">
              <span className="text-white font-black text-sm tabular-nums drop-shadow">
                {optA.percentage}%
              </span>
              <span className="text-white font-black text-sm tabular-nums drop-shadow">
                {optB.percentage}%
              </span>
            </div>
          </div>

          {/* Option labels below bar */}
          <div className="flex justify-between mt-2 gap-2">
            <OptionLabel
              option={optA}
              isSelected={optA.optionId === selectedOption.optionId}
            />
            <OptionLabel
              option={optB}
              isSelected={optB.optionId === selectedOption.optionId}
              align="right"
            />
          </div>
        </div>

        {/* Next button — last to appear */}
        <div
          className="px-5 pb-7 pt-1 animate-fade-up"
          style={{ animationDelay: '260ms' }}
        >
          <button
            type="button"
            onClick={onNext}
            disabled={isLoadingNext}
            className="cursor-pointer w-full py-4 rounded-2xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60 bg-white text-gray-950 shadow-[0_4px_24px_rgba(255,255,255,0.12)] hover:bg-white/92"
          >
            {isLoadingNext ? (
              <>
                <span className="w-4 h-4 border-2 border-gray-300 border-t-gray-950 rounded-full animate-spin" />
                Loading more…
              </>
            ) : nextLabel ? (
              nextLabel
            ) : isLastQuestion ? (
              <>
                All done <span>🎉</span>
              </>
            ) : (
              <>
                Next question <span className="text-base leading-none">→</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function OptionLabel({
  option,
  isSelected,
  align = 'left',
}: {
  option: ApiOption;
  isSelected: boolean;
  align?: 'left' | 'right';
}) {
  return (
    <div
      className={[
        'flex items-center gap-1.5 min-w-0',
        align === 'right' ? 'flex-row-reverse text-right' : 'text-left',
      ].join(' ')}
    >
      {isSelected && (
        <span className="shrink-0 w-4 h-4 rounded-full bg-white/15 flex items-center justify-center">
          <span className="text-[9px] text-white font-black">✓</span>
        </span>
      )}
      <span
        className={[
          'text-xs font-semibold truncate',
          isSelected ? 'text-white' : 'text-white/35',
        ].join(' ')}
      >
        {option.optionText}
      </span>
    </div>
  );
}

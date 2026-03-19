'use client';

import { useEffect, useState } from 'react';
import type { ApiOption } from '@/app/types';

interface ResultOverlayProps {
  selectedOption: ApiOption;
  options: [ApiOption, ApiOption];
  onNext: () => void;
  isLastQuestion: boolean;
  isLoadingNext?: boolean;
}

export function ResultOverlay({
  selectedOption,
  options,
  onNext,
  isLastQuestion,
  isLoadingNext = false,
}: ResultOverlayProps) {
  const agreePercent = selectedOption.percentage;
  const majority = agreePercent >= 50;

  return (
    <div className="absolute inset-x-0 bottom-0 z-30 animate-result-in">
      <div className="bg-gray-950/90 backdrop-blur-2xl border-t border-white/10 rounded-t-3xl px-4 pt-3 pb-5 flex flex-col gap-3.5 shadow-[0_-20px_60px_rgba(0,0,0,0.6)]">
        {/* Drag handle */}
        <div className="flex justify-center pt-0.5">
          <div className="w-9 h-1 bg-white/20 rounded-full" />
        </div>

        {/* Two gradient mini-cards */}
        <div className="flex gap-2.5">
          {options.map((opt) => (
            <MiniCard
              key={opt.optionId}
              option={opt}
              isSelected={opt.optionId === selectedOption.optionId}
            />
          ))}
        </div>

        {/* Agreement insight */}
        <div className="flex items-center justify-center gap-1.5 px-2">
          <span className="text-xl">{majority ? '🤝' : '🔥'}</span>
          <p className="text-white/70 text-sm text-center leading-snug">
            {majority ? (
              <>
                <span className="text-white font-bold">{agreePercent}%</span> of
                people agree with you
              </>
            ) : (
              <>
                You&apos;re in the{' '}
                <span className="text-white font-bold">
                  {agreePercent >= 50 ? 'majority' : 'minority'}
                </span>{' '}
                — only{' '}
                <span className="text-white font-bold">{agreePercent}%</span>{' '}
                agree
              </>
            )}
          </p>
        </div>

        {/* Next button */}
        <button
          type="button"
          onClick={onNext}
          disabled={isLoadingNext}
          className="w-full py-3.5 rounded-2xl bg-white text-gray-950 font-bold text-sm shadow-lg hover:bg-white/90 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-wait"
        >
          {isLoadingNext ? (
            <>
              <span className="w-4 h-4 border-2 border-gray-400 border-t-gray-950 rounded-full animate-spin" />
              Loading more…
            </>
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
  );
}

function MiniCard({
  option,
  isSelected,
}: {
  option: ApiOption;
  isSelected: boolean;
}) {
  const [barWidth, setBarWidth] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setBarWidth(option.percentage), 150);
    return () => clearTimeout(t);
  }, [option.percentage]);

  return (
    <div
      className={[
        'relative flex-1 rounded-2xl overflow-hidden flex flex-col justify-between',
        'h-28 transition-all duration-500',
        isSelected ? 'ring-2 ring-white/40 shadow-lg' : 'opacity-70',
      ].join(' ')}
    >
      {/* Gradient bg */}
      <div className={`absolute inset-0 bg-linear-to-br ${option.gradient}`} />
      {/* Dim overlay for non-selected */}
      {!isSelected && <div className="absolute inset-0 bg-black/40" />}

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center flex-1 gap-0.5 px-3 pt-3">
        <span
          className={[
            'font-black text-white drop-shadow-md leading-none',
            isSelected ? 'text-4xl' : 'text-3xl',
          ].join(' ')}
        >
          {option.percentage}%
        </span>
        <span className="text-white/80 text-xs font-semibold text-center leading-tight max-w-full truncate px-1">
          {option.optionText}
        </span>
        {isSelected && (
          <span className="mt-1 text-white/90 text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
            ✓ Your pick
          </span>
        )}
      </div>

      {/* Progress bar at bottom */}
      <div className="relative z-10 h-1.5 bg-black/30 mx-0 rounded-none overflow-hidden">
        <div
          className={`h-full rounded-r-full ${isSelected ? 'bg-white' : 'bg-white/50'}`}
          style={{
            width: `${barWidth}%`,
            transition: 'width 1.1s cubic-bezier(0.4, 0, 0.2, 1) 0.15s',
          }}
        />
      </div>
    </div>
  );
}

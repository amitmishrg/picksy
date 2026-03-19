'use client';

import { useRef } from 'react';
import type { ApiQuestion } from '@/app/types';
import { OptionCard } from './OptionCard';
import { ResultOverlay } from './ResultOverlay';

interface VoteCardProps {
  question: ApiQuestion;
  voted: boolean;
  selectedOptionId: number | null;
  onVote: (optionId: number) => void;
  onNext: () => void;
  isLastQuestion: boolean;
  isLoadingNext?: boolean;
}

const SWIPE_THRESHOLD = 55;

export function VoteCard({
  question,
  voted,
  selectedOptionId,
  onVote,
  onNext,
  isLastQuestion,
  isLoadingNext = false,
}: VoteCardProps) {
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (voted || touchStartX.current === null || touchStartY.current === null)
      return;

    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;

    if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy) * 1.5) {
      onVote(
        dx > 0 ? question.options[0].optionId : question.options[1].optionId,
      );
    }

    touchStartX.current = null;
    touchStartY.current = null;
  };

  const selectedOption = question.options.find(
    (o) => o.optionId === selectedOptionId,
  );

  return (
    <div
      className="flex flex-1 relative"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Left option */}
      <OptionCard
        option={question.options[0]}
        side="left"
        voted={voted}
        isSelected={selectedOptionId === question.options[0].optionId}
        onVote={onVote}
      />

      {/* Center "OR" divider */}
      <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center justify-center pointer-events-none gap-1">
        <div className="h-12 w-px bg-white/20" />
        <span className="text-white/50 text-xs font-bold uppercase tracking-widest bg-black/30 backdrop-blur-sm px-2 py-1 rounded-full">
          OR
        </span>
        <div className="h-12 w-px bg-white/20" />
      </div>

      {/* Right option */}
      <OptionCard
        option={question.options[1]}
        side="right"
        voted={voted}
        isSelected={selectedOptionId === question.options[1].optionId}
        onVote={onVote}
      />

      {/* Result bottom-sheet after vote */}
      {voted && selectedOption && (
        <ResultOverlay
          selectedOption={selectedOption}
          options={question.options}
          onNext={onNext}
          isLastQuestion={isLastQuestion}
          isLoadingNext={isLoadingNext}
        />
      )}
    </div>
  );
}

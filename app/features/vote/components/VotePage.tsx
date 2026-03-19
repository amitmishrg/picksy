'use client';

import { useState } from 'react';
import type { ApiQuestion, FilterState } from '@/app/types';
import { useFilter, useVoteSession } from '../context';
import { useQuestionsInfinite, useVote } from '../hooks';
import { VoteCard } from './VoteCard';
import { FilterBar } from './FilterBar';

// ── Root: owns data fetching, routes to the right view ───────────────────────

export function VotePage() {
  const { filters, resetFilters } = useFilter();

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useQuestionsInfinite(filters);

  const questions = data?.pages.flat() ?? [];
  const sessionKey = JSON.stringify(filters);

  if (isLoading) {
    return (
      <Shell>
        <FilterBar />
        <CenteredContent>
          <div className="w-8 h-8 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
          <p className="text-white/40 text-sm">Loading questions…</p>
        </CenteredContent>
      </Shell>
    );
  }

  if (isError) {
    return (
      <Shell>
        <FilterBar />
        <CenteredContent>
          <span className="text-5xl">😬</span>
          <p className="text-white/60 text-sm">Failed to load questions</p>
          <button
            onClick={resetFilters}
            className="px-6 py-3 rounded-2xl bg-white text-gray-950 font-bold text-sm hover:bg-white/90 active:scale-95 transition-all"
          >
            Try again
          </button>
        </CenteredContent>
      </Shell>
    );
  }

  if (questions.length === 0) {
    return (
      <Shell>
        <FilterBar />
        <CenteredContent>
          <span className="text-5xl">🔍</span>
          <p className="text-white font-bold text-lg">No questions found</p>
          <p className="text-white/40 text-sm">
            Try a different category or location
          </p>
          <button
            onClick={resetFilters}
            className="px-6 py-3 rounded-2xl bg-white/10 text-white font-semibold text-sm border border-white/10 hover:bg-white/15 active:scale-95 transition-all"
          >
            Clear filters
          </button>
        </CenteredContent>
      </Shell>
    );
  }

  return (
    <Shell>
      <FilterBar />
      {/* key remounts VoteSession cleanly when filters change */}
      <VoteSession
        key={sessionKey}
        questions={questions}
        filters={filters}
        hasNextPage={!!hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        fetchNextPage={fetchNextPage}
      />
    </Shell>
  );
}

// ── VoteSession: navigation + voting state ────────────────────────────────────

interface VoteSessionProps {
  questions: ApiQuestion[];
  filters: FilterState;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
}

function VoteSession({
  questions,
  filters,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
}: VoteSessionProps) {
  const { markVoted, hasVoted, resetSession } = useVoteSession();
  const vote = useVote(filters);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [voted, setVoted] = useState(false);
  const [selectedOptionId, setSelectedOptionId] = useState<number | null>(null);
  const [isExiting, setIsExiting] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const currentQuestion = questions[currentIndex];
  const isLastLoaded = currentIndex === questions.length - 1;
  // Truly last only when no more pages exist
  const isLastQuestion = isLastLoaded && !hasNextPage;

  const handleVote = (optionId: number) => {
    if (voted || !currentQuestion) return;
    if (hasVoted(currentQuestion.id)) return;
    setSelectedOptionId(optionId);
    setVoted(true);
    markVoted(currentQuestion.id);
    // Optimistic update fires immediately via onMutate in useVote
    vote.mutate({ questionId: currentQuestion.id, optionId });
  };

  const handleNext = () => {
    if (isExiting) return;

    // Prefetch next page when approaching the end (3 questions before)
    if (
      currentIndex >= questions.length - 3 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }

    // Last loaded question and still fetching more — wait for next page
    if (isLastLoaded && isFetchingNextPage) return;

    // Truly done — no more pages
    if (isLastLoaded && !hasNextPage) {
      setIsExiting(true);
      setTimeout(() => setIsFinished(true), 350);
      return;
    }

    setIsExiting(true);
    setTimeout(() => {
      setCurrentIndex((i) => i + 1);
      setVoted(false);
      setSelectedOptionId(null);
      setIsExiting(false);
    }, 350);
  };

  const handleRestart = () => {
    setIsExiting(true);
    resetSession();
    setTimeout(() => {
      setCurrentIndex(0);
      setVoted(false);
      setSelectedOptionId(null);
      setIsFinished(false);
      setIsExiting(false);
    }, 350);
  };

  // ── All done ────────────────────────────────────────────────────────────
  if (isFinished) {
    return (
      <div
        className={[
          'flex flex-col flex-1 items-center justify-center gap-6 px-6 transition-opacity duration-350',
          isExiting ? 'opacity-0' : 'opacity-100 animate-page-in',
        ].join(' ')}
      >
        <div className="text-6xl">🎉</div>
        <h2 className="text-white text-3xl font-black text-center">
          You&apos;re all caught up!
        </h2>
        <p className="text-white/40 text-center text-sm">
          You&apos;ve answered all {currentIndex + 1} questions.
        </p>
        <button
          onClick={handleRestart}
          className="mt-2 px-8 py-4 rounded-2xl bg-white text-gray-950 font-bold text-base shadow-xl hover:bg-white/90 active:scale-95 transition-all duration-200"
        >
          Start over ↺
        </button>
      </div>
    );
  }

  // ── Voting ──────────────────────────────────────────────────────────────
  return (
    <div
      className={[
        'flex flex-col flex-1 overflow-hidden transition-all duration-350',
        isExiting ? 'opacity-0 scale-[0.98]' : 'opacity-100 scale-100',
      ].join(' ')}
      style={{ transformOrigin: 'center' }}
    >
      <QuestionHeader question={currentQuestion} />

      <VoteCard
        key={currentQuestion.id}
        question={currentQuestion}
        voted={voted}
        selectedOptionId={selectedOptionId}
        onVote={handleVote}
        onNext={handleNext}
        isLastQuestion={isLastQuestion}
        isLoadingNext={isLastLoaded && isFetchingNextPage}
      />

      {/* Bottom bar: counter + swipe hint */}
      <div className="relative z-30 flex items-center justify-between px-5 py-3 pb-6 h-[56px]">
        {/* Swipe hint — only before voting */}
        <div className="flex-1 flex items-center justify-center gap-3">
          {!voted && (
            <>
              <span className="text-white/20 text-lg">←</span>
              <span className="text-white/25 text-xs font-medium tracking-wide">
                Tap or swipe to pick
              </span>
              <span className="text-white/20 text-lg">→</span>
            </>
          )}
        </div>

        {/* Counter — always visible, bottom right */}
        <span className="absolute right-5 text-white/25 text-xs font-medium tabular-nums">
          {currentIndex + 1}
          <span className="text-white/15"> / {questions.length}</span>
          {isFetchingNextPage && (
            <span className="ml-1.5 inline-block w-3 h-3 border border-white/20 border-t-white/50 rounded-full animate-spin align-middle" />
          )}
        </span>
      </div>
    </div>
  );
}

// ── Question header ───────────────────────────────────────────────────────────

const CATEGORY_META: Record<string, { emoji: string; from: string; to: string }> = {
  fun:       { emoji: '🎮', from: 'from-violet-500/25', to: 'to-purple-500/5'  },
  food:      { emoji: '🍔', from: 'from-orange-500/25', to: 'to-amber-500/5'   },
  movies:    { emoji: '🎬', from: 'from-red-500/25',    to: 'to-rose-500/5'    },
  sports:    { emoji: '🏏', from: 'from-green-500/25',  to: 'to-emerald-500/5' },
  travel:    { emoji: '✈️',  from: 'from-teal-500/25',   to: 'to-cyan-500/5'    },
  tech:      { emoji: '📱', from: 'from-blue-500/25',   to: 'to-sky-500/5'     },
  lifestyle: { emoji: '💼', from: 'from-pink-500/25',   to: 'to-rose-500/5'    },
};

const LOCATION_EMOJI: Record<string, string> = {
  global:    '🌍',
  india:     '🇮🇳',
  bangalore: '🏙️',
};

function QuestionHeader({ question }: { question: ApiQuestion }) {
  const meta = CATEGORY_META[question.category] ?? {
    emoji: '❓', from: 'from-white/8', to: 'to-transparent',
  };
  const locEmoji = LOCATION_EMOJI[question.location] ?? '📍';

  return (
    <div className="relative z-30 shrink-0 px-5 pt-3 pb-3 overflow-hidden animate-page-in">
      {/* Per-category colour wash — fades downward into the cards */}
      <div
        className={`pointer-events-none absolute inset-0 bg-linear-to-b ${meta.from} ${meta.to}`}
      />

      {/* Category + location row */}
      <div className="relative flex items-center justify-center gap-2 mb-2">
        <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/8 border border-white/10 text-white/65 text-[11px] font-semibold capitalize tracking-wide">
          {meta.emoji} {question.category}
        </span>
        <span className="text-white/20 text-[10px]">·</span>
        <span className="text-white/35 text-[11px] font-medium capitalize">
          {locEmoji} {question.location}
        </span>
      </div>

      {/* Question text */}
      <h2 className="relative text-white text-xl sm:text-2xl font-black text-center leading-snug tracking-tight max-w-sm mx-auto">
        {question.text}
      </h2>
    </div>
  );
}

// ── Layout helpers ────────────────────────────────────────────────────────────

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-full flex flex-col overflow-hidden">
      {children}
    </div>
  );
}

function CenteredContent({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4 px-6 text-center">
        {children}
      </div>
    </div>
  );
}

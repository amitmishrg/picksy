'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import type { ApiQuestion, ApiOption } from '@/app/types';
import { postVote } from '@/lib/apiClient';
import { useVoterId } from '@/lib/useVoterId';
import { QuestionHeader } from '@/app/features/vote/components/QuestionHeader';
import { VoteCard } from '@/app/features/vote/components/VoteCard';

export function ShareQuestion({ question }: { question: ApiQuestion }) {
  const router = useRouter();
  const voterId = useVoterId();

  const [voted, setVoted] = useState(false);
  const [selectedOptionId, setSelectedOptionId] = useState<number | null>(null);
  const [localQuestion, setLocalQuestion] = useState<ApiQuestion>(question);

  const mutation = useMutation({
    mutationFn: ({ optionId }: { optionId: number }) =>
      postVote(question.id, optionId, voterId || undefined),

    // Optimistic update
    onMutate: ({ optionId }) => {
      setLocalQuestion((q) => {
        const newTotal = q.totalVotes + 1;
        const newOptions = q.options.map((opt) => {
          const newCount = opt.optionId === optionId ? opt.voteCount + 1 : opt.voteCount;
          return { ...opt, voteCount: newCount, percentage: Math.round((newCount / newTotal) * 100) };
        }) as [ApiOption, ApiOption];
        return { ...q, totalVotes: newTotal, options: newOptions };
      });
    },

    onSuccess: (result) => {
      setLocalQuestion((q) => {
        const updatedOptions = q.options.map((existing) => {
          const fresh = result.options.find((o) => o.optionId === existing.optionId);
          return fresh ?? existing;
        }) as [ApiOption, ApiOption];
        return { ...q, totalVotes: result.totalVotes, options: updatedOptions };
      });
    },
  });

  const handleVote = (optionId: number) => {
    if (voted) return;
    setSelectedOptionId(optionId);
    setVoted(true);
    mutation.mutate({ optionId });
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <QuestionHeader question={localQuestion} hideShare />

      <VoteCard
        question={localQuestion}
        voted={voted}
        selectedOptionId={selectedOptionId}
        onVote={handleVote}
        onNext={() => router.push('/')}
        isLastQuestion={false}
        nextLabel="Vote on more questions →"
      />

      {/* Bottom hint */}
      {!voted && (
        <div className="relative z-30 flex items-center justify-center gap-3 px-5 py-3 pb-6">
          <span className="text-white/20 text-lg">←</span>
          <span className="text-white/25 text-xs font-medium tracking-wide">
            Tap or swipe to pick
          </span>
          <span className="text-white/20 text-lg">→</span>
        </div>
      )}
    </div>
  );
}

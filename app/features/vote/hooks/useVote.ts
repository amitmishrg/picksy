import {
  useMutation,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';
import { postVote } from '@/lib/apiClient';
import { useVoterId } from '@/lib/useVoterId';
import type { ApiOption, ApiQuestion, FilterState } from '@/app/types';
import { infiniteQuestionsKey } from './useQuestionsInfinite';
import { useState } from 'react';

interface VoteArgs {
  questionId: number;
  optionId: number;
}

const SEED_KEY = 'picksy_session_seed';

function getCurrentSeed(): number {
  if (typeof window === 'undefined') return 0;
  return parseInt(sessionStorage.getItem(SEED_KEY) ?? '0', 10);
}

function patchQuestion(
  q: ApiQuestion,
  questionId: number,
  updater: (q: ApiQuestion) => ApiQuestion,
): ApiQuestion {
  return q.id === questionId ? updater(q) : q;
}

function patchPages(
  cached: InfiniteData<ApiQuestion[]> | undefined,
  questionId: number,
  updater: (q: ApiQuestion) => ApiQuestion,
): InfiniteData<ApiQuestion[]> | undefined {
  if (!cached) return cached;
  return {
    ...cached,
    pages: cached.pages.map((page) =>
      page.map((q) => patchQuestion(q, questionId, updater)),
    ),
  };
}

export function useVote(filters: Partial<FilterState>) {
  const queryClient = useQueryClient();
  const voterId = useVoterId();
  const [seed] = useState<number>(() => getCurrentSeed());
  const key = infiniteQuestionsKey(filters, voterId, seed);

  return useMutation({
    mutationFn: ({ questionId, optionId }: VoteArgs) =>
      postVote(questionId, optionId, voterId || undefined),

    onMutate: async ({ questionId, optionId }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const snapshot =
        queryClient.getQueryData<InfiniteData<ApiQuestion[]>>(key);
      queryClient.setQueryData<InfiniteData<ApiQuestion[]>>(key, (cached) =>
        patchPages(cached, questionId, (q) => {
          const newTotal = q.totalVotes + 1;
          const newOptions = q.options.map((opt) => {
            const newCount =
              opt.optionId === optionId ? opt.voteCount + 1 : opt.voteCount;
            return {
              ...opt,
              voteCount: newCount,
              percentage: Math.round((newCount / newTotal) * 100),
            };
          }) as [ApiOption, ApiOption];
          return { ...q, totalVotes: newTotal, options: newOptions };
        }),
      );
      return { snapshot };
    },

    onSuccess: (result) => {
      queryClient.setQueryData<InfiniteData<ApiQuestion[]>>(key, (cached) =>
        patchPages(cached, result.questionId, (q) => {
          const updatedOptions = q.options.map((existing) => {
            const fresh = result.options.find(
              (o) => o.optionId === existing.optionId,
            );
            return fresh ?? existing;
          }) as [ApiOption, ApiOption];
          return {
            ...q,
            totalVotes: result.totalVotes,
            options: updatedOptions,
          };
        }),
      );
    },

    onError: (_error, _vars, context) => {
      if (context?.snapshot) queryClient.setQueryData(key, context.snapshot);
    },
  });
}

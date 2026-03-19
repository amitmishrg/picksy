import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { postVote } from "@/lib/apiClient";
import type { ApiOption, ApiQuestion, FilterState } from "@/app/types";
import { infiniteQuestionsKey } from "./useQuestionsInfinite";

interface VoteArgs {
  questionId: number;
  optionId: number;
}

function patchQuestion(
  q: ApiQuestion,
  questionId: number,
  updater: (q: ApiQuestion) => ApiQuestion
): ApiQuestion {
  return q.id === questionId ? updater(q) : q;
}

function patchPages(
  cached: InfiniteData<ApiQuestion[]> | undefined,
  questionId: number,
  updater: (q: ApiQuestion) => ApiQuestion
): InfiniteData<ApiQuestion[]> | undefined {
  if (!cached) return cached;
  return {
    ...cached,
    pages: cached.pages.map((page) =>
      page.map((q) => patchQuestion(q, questionId, updater))
    ),
  };
}

export function useVote(filters: Partial<FilterState>) {
  const queryClient = useQueryClient();
  const key = infiniteQuestionsKey(filters);

  return useMutation({
    mutationFn: ({ questionId, optionId }: VoteArgs) =>
      postVote(questionId, optionId),

    // ── Optimistic: increment voted option count immediately ─────────────
    onMutate: async ({ questionId, optionId }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const snapshot = queryClient.getQueryData<InfiniteData<ApiQuestion[]>>(key);

      queryClient.setQueryData<InfiniteData<ApiQuestion[]>>(
        key,
        (cached) =>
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
          })
      );

      return { snapshot };
    },

    // ── Success: replace optimistic data with real server counts ─────────
    onSuccess: (result) => {
      queryClient.setQueryData<InfiniteData<ApiQuestion[]>>(
        key,
        (cached) =>
          patchPages(cached, result.questionId, (q) => {
            // Match by optionId to preserve display order regardless of API array order
            const updatedOptions = q.options.map((existing) => {
              const fresh = result.options.find(
                (o) => o.optionId === existing.optionId
              );
              return fresh ?? existing;
            }) as [ApiOption, ApiOption];
            return { ...q, totalVotes: result.totalVotes, options: updatedOptions };
          })
      );
    },

    // ── Error: roll back to snapshot ────────────────────────────────────
    onError: (_error, _vars, context) => {
      if (context?.snapshot) {
        queryClient.setQueryData(key, context.snapshot);
      }
    },
  });
}

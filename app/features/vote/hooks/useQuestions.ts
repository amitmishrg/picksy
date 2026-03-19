import { useQuery } from "@tanstack/react-query";
import { fetchQuestions } from "@/lib/apiClient";
import type { FilterState } from "@/app/types";

export const questionsQueryKey = (filters: Partial<FilterState>) =>
  ["questions", filters] as const;

export function useQuestions(filters: Partial<FilterState> = {}) {
  return useQuery({
    queryKey: questionsQueryKey(filters),
    queryFn: () => fetchQuestions(filters),
  });
}

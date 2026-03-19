import type { ApiQuestion, FilterState, TrendingFilters, TrendingQuestion, VoteResponse } from "@/app/types";

export type FetchQuestionsParams = Partial<FilterState> & {
  skip?: number;
  take?: number;
  voterId?: string;
  seed?: number;
};

export async function fetchQuestions(
  params: FetchQuestionsParams = {}
): Promise<ApiQuestion[]> {
  const sp = new URLSearchParams();
  if (params.category) sp.set("category", params.category);
  if (params.location) sp.set("location", params.location);
  if (params.time && params.time !== "all") sp.set("time", params.time);
  if (params.type && params.type !== "latest") sp.set("type", params.type);
  if (params.skip !== undefined) sp.set("skip", String(params.skip));
  if (params.take !== undefined) sp.set("take", String(params.take));
  if (params.voterId) sp.set("voterId", params.voterId);
  if (params.seed) sp.set("seed", String(params.seed));

  const res = await fetch(`/api/questions?${sp}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch questions");
  return res.json();
}

export async function fetchTrending(
  params: Partial<TrendingFilters> & { skip?: number; take?: number } = {}
): Promise<TrendingQuestion[]> {
  const sp = new URLSearchParams();
  if (params.window)   sp.set("window",   params.window);
  if (params.category) sp.set("category", params.category);
  if (params.location) sp.set("location", params.location);
  if (params.skip !== undefined) sp.set("skip", String(params.skip));
  if (params.take !== undefined) sp.set("take", String(params.take));
  const res = await fetch(`/api/trending?${sp}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch trending questions");
  return res.json();
}

export async function postVote(
  questionId: number,
  optionId: number,
  voterId?: string
): Promise<VoteResponse> {
  const res = await fetch("/api/vote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ questionId, optionId, voterId }),
  });
  if (!res.ok) throw new Error("Failed to record vote");
  return res.json();
}

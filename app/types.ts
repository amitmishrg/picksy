export type ApiOption = {
  optionId: number;
  optionText: string;
  gradient: string;
  voteCount: number;
  percentage: number;
};

export type ApiQuestion = {
  id: number;
  text: string;
  category: string;
  location: string;
  createdAt: string;
  totalVotes: number;
  options: [ApiOption, ApiOption];
};

export type FilterState = {
  category: string | null;
  location: string | null;
  time: "today" | "week" | "all";
  type: "latest" | "close" | "dominant";
};

export type VoteResponse = {
  success: boolean;
  questionId: number;
  totalVotes: number;
  options: ApiOption[];
};

export type TrendingQuestion = ApiQuestion & {
  trendingScore: number;
  recentVotes: number;
  rank: number;
};

export type TrendingWindow = "1h" | "6h" | "24h" | "7d";

export type TrendingFilters = {
  window: TrendingWindow;
  category: string | null;
  location: string | null;
};

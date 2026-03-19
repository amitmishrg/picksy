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
  type: "latest" | "trending" | "close" | "dominant";
};

export type VoteResponse = {
  success: boolean;
  questionId: number;
  totalVotes: number;
  options: ApiOption[];
};

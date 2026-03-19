// ── Types ─────────────────────────────────────────────────────────────────────
// These reflect Prisma _count includes — no Vote rows are loaded.

export type OptionWithCount = {
  id: number;
  text: string;
  gradient: string;
  questionId: number;
  _count: { votes: number };
};

export type QuestionWithCounts = {
  id: number;
  text: string;
  category: string;
  location: string;
  createdAt: Date;
  options: OptionWithCount[];
  _count: { votes: number };
};

export type VoteStat = {
  optionId: number;
  optionText: string;
  gradient: string;
  voteCount: number;
  percentage: number;
};

export type VoteStats = {
  totalVotes: number;
  options: VoteStat[];
};

// ── Helpers ───────────────────────────────────────────────────────────────────

export function getVoteStats(question: QuestionWithCounts): VoteStats {
  const totalVotes = question._count.votes;

  const options: VoteStat[] = question.options.map((opt) => ({
    optionId: opt.id,
    optionText: opt.text,
    gradient: opt.gradient,
    voteCount: opt._count.votes,
    percentage:
      totalVotes === 0
        ? 0
        : Math.round((opt._count.votes / totalVotes) * 100),
  }));

  return { totalVotes, options };
}

/**
 * Trending score: weights recent activity heavily.
 * recentVotes = votes cast in the last 6 hours (aggregated in DB via groupBy).
 */
export function getTrendingScore(
  totalVotes: number,
  recentVotes: number
): number {
  return recentVotes * 2 + totalVotes;
}

export type TimeFilter = "today" | "week" | "all";

export function getTimeFilter(time: TimeFilter): Date | null {
  if (time === "today") return new Date(Date.now() - 24 * 60 * 60 * 1000);
  if (time === "week") return new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  return null;
}

export function formatQuestion(question: QuestionWithCounts) {
  const stats = getVoteStats(question);
  return {
    id: question.id,
    text: question.text,
    category: question.category,
    location: question.location,
    createdAt: question.createdAt,
    totalVotes: stats.totalVotes,
    options: stats.options,
  };
}

// ── Shared Prisma include shape ───────────────────────────────────────────────
// Import this wherever you query questions to stay consistent.

export const questionInclude = {
  options: {
    include: {
      _count: { select: { votes: true } },
    },
  },
  _count: { select: { votes: true } },
} as const;

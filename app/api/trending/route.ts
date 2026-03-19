import { type NextRequest } from "next/server";
import { prisma } from "../../../lib/db";
import {
  formatQuestion,
  getTrendingScore,
  questionInclude,
  type QuestionWithCounts,
} from "../../../lib/utils";

export const dynamic = "force-dynamic";

const WINDOW_MS: Record<string, number> = {
  "1h":  1  * 60 * 60 * 1000,
  "6h":  6  * 60 * 60 * 1000,
  "24h": 24 * 60 * 60 * 1000,
  "7d":  7  * 24 * 60 * 60 * 1000,
};

const PAGE_SIZE = 10;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const skip     = Math.max(0, parseInt(searchParams.get("skip") ?? "0", 10));
    const take     = Math.min(50, parseInt(searchParams.get("take") ?? String(PAGE_SIZE), 10));
    const window   = searchParams.get("window") ?? "6h";
    const category = searchParams.get("category") ?? undefined;
    const location = searchParams.get("location") ?? undefined;

    const windowMs  = WINDOW_MS[window] ?? WINDOW_MS["6h"];
    const windowAgo = new Date(Date.now() - windowMs);

    const [questions, recentCounts] = await Promise.all([
      prisma.question.findMany({
        where: {
          ...(category && { category }),
          ...(location && { location }),
        },
        include: questionInclude,
      }),
      prisma.vote.groupBy({
        by: ["questionId"],
        where: { createdAt: { gte: windowAgo } },
        _count: { id: true },
      }),
    ]);

    const recentMap = new Map(
      recentCounts.map((r) => [r.questionId, r._count.id])
    );

    const scored = (questions as unknown as QuestionWithCounts[])
      .filter((q) => q._count.votes > 0)
      .map((q) => {
        const recentVotes = recentMap.get(q.id) ?? 0;
        return {
          question: q,
          recentVotes,
          score: getTrendingScore(q._count.votes, recentVotes, q.createdAt),
        };
      })
      .sort((a, b) => b.score - a.score);

    const page = scored.slice(skip, skip + take);

    return Response.json(
      page.map(({ question, score, recentVotes }, i) => ({
        ...formatQuestion(question),
        trendingScore: score,
        recentVotes,
        rank: skip + i + 1,
      }))
    );
  } catch (error) {
    console.error("[GET /api/trending]", error);
    return Response.json(
      { error: "Failed to fetch trending questions" },
      { status: 500 }
    );
  }
}

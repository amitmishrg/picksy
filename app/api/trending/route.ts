import { prisma } from "../../../lib/db";
import {
  formatQuestion,
  getTrendingScore,
  questionInclude,
  type QuestionWithCounts,
} from "../../../lib/utils";

export const dynamic = "force-dynamic";

const SIX_HOURS_AGO = () => new Date(Date.now() - 6 * 60 * 60 * 1000);

export async function GET() {
  try {
    // Run both queries in parallel — DB does all the work
    const [questions, recentCounts] = await Promise.all([
      prisma.question.findMany({ include: questionInclude }),
      prisma.vote.groupBy({
        by: ["questionId"],
        where: { createdAt: { gte: SIX_HOURS_AGO() } },
        _count: { id: true },
      }),
    ]);

    const recentMap = new Map(
      recentCounts.map((r) => [r.questionId, r._count.id])
    );

    const sorted = (questions as unknown as QuestionWithCounts[])
      .map((q) => ({
        question: q,
        score: getTrendingScore(q._count.votes, recentMap.get(q.id) ?? 0),
      }))
      .sort((a, b) => b.score - a.score);

    return Response.json(
      sorted.map(({ question, score }) => ({
        ...formatQuestion(question),
        trendingScore: score,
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

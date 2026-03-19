import type { NextRequest } from "next/server";
import { prisma } from "../../../lib/db";
import {
  formatQuestion,
  getTimeFilter,
  getTrendingScore,
  getVoteStats,
  questionInclude,
  type QuestionWithCounts,
  type TimeFilter,
} from "../../../lib/utils";

export const dynamic = "force-dynamic";

const SIX_HOURS_AGO = () => new Date(Date.now() - 6 * 60 * 60 * 1000);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const category = searchParams.get("category") ?? undefined;
    const location = searchParams.get("location") ?? undefined;
    const time = (searchParams.get("time") ?? "all") as TimeFilter;
    const type = searchParams.get("type") ?? "latest";

    const since = getTimeFilter(time);
    const skip = Math.max(0, parseInt(searchParams.get("skip") ?? "0", 10));
    const take = Math.min(100, parseInt(searchParams.get("take") ?? "200", 10));

    const questions = (await prisma.question.findMany({
      where: {
        ...(category && { category }),
        ...(location && { location }),
        ...(since && { createdAt: { gte: since } }),
      },
      include: questionInclude,
      orderBy: { id: "asc" },
      skip,
      take,
    })) as QuestionWithCounts[];

    let sorted: QuestionWithCounts[];

    if (type === "trending") {
      // Aggregate recent votes in DB — no Vote rows transferred to Node.js
      const recentCounts = await prisma.vote.groupBy({
        by: ["questionId"],
        where: { createdAt: { gte: SIX_HOURS_AGO() } },
        _count: { id: true },
      });
      const recentMap = new Map(
        recentCounts.map((r) => [r.questionId, r._count.id])
      );

      sorted = [...questions].sort(
        (a, b) =>
          getTrendingScore(b._count.votes, recentMap.get(b.id) ?? 0) -
          getTrendingScore(a._count.votes, recentMap.get(a.id) ?? 0)
      );
    } else if (type === "close") {
      sorted = questions.filter((q) => {
        const stats = getVoteStats(q);
        if (stats.totalVotes === 0 || stats.options.length < 2) return false;
        return (
          Math.abs(stats.options[0].percentage - stats.options[1].percentage) <
          10
        );
      });
    } else if (type === "dominant") {
      sorted = questions.filter((q) => {
        const stats = getVoteStats(q);
        if (stats.totalVotes === 0 || stats.options.length < 2) return false;
        return stats.options.some((opt) => opt.percentage > 80);
      });
    } else {
      sorted = questions;
    }

    return Response.json(sorted.map(formatQuestion));
  } catch (error) {
    console.error("[GET /api/questions]", error);
    return Response.json(
      { error: "Failed to fetch questions" },
      { status: 500 }
    );
  }
}

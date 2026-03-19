import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import {
  formatQuestion,
  getTimeFilter,
  getVoteStats,
  questionInclude,
  type QuestionWithCounts,
  type TimeFilter,
} from '@/lib/utils';

export const dynamic = 'force-dynamic';

// ── Seeded shuffle (Mulberry32 PRNG + Fisher-Yates) ──────────────────────────
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const rng = mulberry32(seed);
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const category = searchParams.get('category') ?? undefined;
    const location = searchParams.get('location') ?? undefined;
    const time = (searchParams.get('time') ?? 'all') as TimeFilter;
    const type = searchParams.get('type') ?? 'latest';
    const voterId = searchParams.get('voterId') ?? undefined;
    const seed = parseInt(searchParams.get('seed') ?? '0', 10);

    const since = getTimeFilter(time);
    const skip = Math.max(0, parseInt(searchParams.get('skip') ?? '0', 10));
    const take = Math.min(100, parseInt(searchParams.get('take') ?? '200', 10));

    const questions = (await prisma.question.findMany({
      where: {
        ...(category && { category }),
        ...(location && { location }),
        ...(since && { createdAt: { gte: since } }),
        // Server-side filter: skip questions the voter already answered
        ...(voterId && {
          votes: { none: { voterId } },
        }),
      },
      include: questionInclude,
      orderBy: { id: 'asc' },
    })) as QuestionWithCounts[];

    // Apply deterministic shuffle so each session sees a unique order
    // but paginated requests within the same session stay consistent.
    const shuffled = seed ? seededShuffle(questions, seed) : questions;

    let sorted: QuestionWithCounts[];

    if (type === 'close') {
      sorted = shuffled.filter((q) => {
        const stats = getVoteStats(q);
        if (stats.totalVotes === 0 || stats.options.length < 2) return false;
        return (
          Math.abs(stats.options[0].percentage - stats.options[1].percentage) <
          10
        );
      });
    } else if (type === 'dominant') {
      sorted = shuffled.filter((q) => {
        const stats = getVoteStats(q);
        if (stats.totalVotes === 0 || stats.options.length < 2) return false;
        return stats.options.some((opt) => opt.percentage > 80);
      });
    } else {
      sorted = shuffled;
    }

    // Apply pagination after shuffle (consistent across pages within same seed)
    const paginated = sorted.slice(skip, skip + take);

    return Response.json(paginated.map(formatQuestion));
  } catch (error) {
    console.error('[GET /api/questions]', error);
    return Response.json(
      { error: 'Failed to fetch questions' },
      { status: 500 },
    );
  }
}

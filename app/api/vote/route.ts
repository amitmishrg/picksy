import { prisma } from "../../../lib/db";
import {
  getVoteStats,
  questionInclude,
  type QuestionWithCounts,
} from "../../../lib/utils";

export const dynamic = "force-dynamic";

// Prisma unique-constraint violation code
const PRISMA_UNIQUE_VIOLATION = "P2002";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { questionId, optionId, voterId } = body as {
      questionId: number;
      optionId: number;
      voterId?: string;
    };

    if (!questionId || !optionId) {
      return Response.json(
        { error: "questionId and optionId are required" },
        { status: 400 }
      );
    }

    // Validate option belongs to question
    const option = await prisma.option.findFirst({
      where: { id: optionId, questionId },
      select: { id: true },
    });

    if (!option) {
      return Response.json(
        { error: "Option not found for this question" },
        { status: 404 }
      );
    }

    // Insert vote, then re-fetch counts — both in a transaction
    const [, question] = await prisma.$transaction([
      prisma.vote.create({
        data: {
          optionId,
          questionId,
          // Only persist voterId when provided; legacy rows stay null
          ...(voterId ? { voterId } : {}),
        },
      }),
      prisma.question.findUniqueOrThrow({
        where: { id: questionId },
        include: questionInclude,
      }),
    ]);

    const stats = getVoteStats(question as unknown as QuestionWithCounts);

    return Response.json({
      success: true,
      questionId,
      totalVotes: stats.totalVotes,
      options: stats.options,
    });
  } catch (error: unknown) {
    // Duplicate vote — unique constraint (questionId, voterId)
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: string }).code === PRISMA_UNIQUE_VIOLATION
    ) {
      return Response.json({ alreadyVoted: true }, { status: 409 });
    }

    console.error("[POST /api/vote]", error);
    return Response.json({ error: "Failed to record vote" }, { status: 500 });
  }
}

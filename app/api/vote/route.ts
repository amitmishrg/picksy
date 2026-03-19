import { prisma } from "../../../lib/db";
import {
  getVoteStats,
  questionInclude,
  type QuestionWithCounts,
} from "../../../lib/utils";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { questionId, optionId } = body as {
      questionId: number;
      optionId: number;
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
      prisma.vote.create({ data: { optionId, questionId } }),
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
  } catch (error) {
    console.error("[POST /api/vote]", error);
    return Response.json({ error: "Failed to record vote" }, { status: 500 });
  }
}

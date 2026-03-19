import { prisma } from '@/lib/db';
import {
  formatQuestion,
  questionInclude,
  type QuestionWithCounts,
} from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const questionId = parseInt(id, 10);

    if (isNaN(questionId)) {
      return Response.json({ error: 'Invalid question ID' }, { status: 400 });
    }

    const question = (await prisma.question.findUnique({
      where: { id: questionId },
      include: questionInclude,
    })) as QuestionWithCounts | null;

    if (!question) {
      return Response.json({ error: 'Question not found' }, { status: 404 });
    }

    return Response.json(formatQuestion(question));
  } catch (error) {
    console.error('[GET /api/questions/:id]', error);
    return Response.json(
      { error: 'Failed to fetch question' },
      { status: 500 },
    );
  }
}

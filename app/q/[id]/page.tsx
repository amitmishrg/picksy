import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { prisma } from '@/lib/db';
import { formatQuestion, questionInclude, type QuestionWithCounts } from '@/lib/utils';
import type { ApiQuestion } from '@/app/types';
import { ShareQuestion } from './ShareQuestion';
import { Suspense } from 'react';

interface Props {
  params: Promise<{ id: string }>;
}

async function fetchQuestion(id: string) {
  const questionId = parseInt(id, 10);
  if (isNaN(questionId)) return null;

  const question = (await prisma.question.findUnique({
    where: { id: questionId },
    include: questionInclude,
  })) as QuestionWithCounts | null;

  if (!question) return null;
  const formatted = formatQuestion(question);
  // formatQuestion returns Date for createdAt; ApiQuestion expects string (mirrors JSON serialization).
  // Cast options to tuple — questions always have exactly 2 options.
  return {
    ...formatted,
    createdAt: formatted.createdAt.toISOString(),
    options: formatted.options as ApiQuestion['options'],
  };
}

// Rich Open Graph metadata so shared links look great on WhatsApp, Twitter, etc.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const question = await fetchQuestion(id);

  if (!question) {
    return { title: 'Question not found — Picksy' };
  }

  const [optA, optB] = question.options;
  const description = `${optA.optionText} vs ${optB.optionText} · ${question.totalVotes} votes so far`;

  return {
    title: `${question.text} — Picksy`,
    description,
    openGraph: {
      title: question.text,
      description,
      siteName: 'Picksy',
    },
    twitter: {
      card: 'summary',
      title: question.text,
      description,
    },
  };
}

export default async function ShareQuestionPage({ params }: Props) {
  const { id } = await params;
  const question = await fetchQuestion(id);

  if (!question) notFound();

  return (
    <Suspense>
      <ShareQuestion question={question} />
    </Suspense>
  );
}

import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client";
import { generateQuestions } from "../lib/generateQuestions";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  await prisma.vote.deleteMany();
  await prisma.option.deleteMany();
  await prisma.question.deleteMany();
  console.log("  Cleared existing data\n");

  const questions = generateQuestions(200);

  // 1. Bulk-insert all questions in one round trip
  await prisma.question.createMany({
    data: questions.map((q) => ({
      text: q.text,
      category: q.category,
      location: q.location,
    })),
  });
  console.log(`  Inserted ${questions.length} questions`);

  // 2. Fetch the inserted questions to get their IDs (ordered by id asc = insertion order)
  const inserted = await prisma.question.findMany({
    orderBy: { id: "asc" },
    select: { id: true },
  });

  // 3. Bulk-insert all options in one round trip
  const optionsData = questions.flatMap((q, i) =>
    q.options.map((opt) => ({
      text: opt.text,
      gradient: opt.gradient,
      questionId: inserted[i].id,
    }))
  );

  await prisma.option.createMany({ data: optionsData });
  console.log(`  Inserted ${optionsData.length} options`);

  console.log("\nSeed complete. 200 questions, 400 options, 0 votes.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

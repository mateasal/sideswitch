import { PrismaClient } from "@prisma/client";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";

const prisma = new PrismaClient();

// Must match lib/schemas.ts BriefingSchema exactly.
const BriefingSchema = z
  .object({
    keyFacts: z.array(z.string().min(5).max(180)).min(2).max(5),
    caseFor: z.array(z.string().min(5).max(200)).min(2).max(4),
    caseAgainst: z.array(z.string().min(5).max(200)).min(2).max(4),
  })
  .strict();

// Phase 1: a single apolitical topic. Phase 2 will add the full rotation
// with scheduledFor dates.
const topics = [
  {
    id: "seed-daily-1",
    claim: "A four-day work week should become the standard.",
    category: "work",
    aiStance: "against",
    framing:
      "Same pay, one fewer day. The question is whether output holds up and whether every job can fit the model.",
  },
];

async function generateBriefing(topic) {
  if (!process.env.OPENAI_API_KEY) {
    console.warn("OPENAI_API_KEY not set — skipping briefing generation.");
    return null;
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const system = [
    "You are a neutral research briefing engine.",
    "Your job is to prepare a debate participant with essential facts and the strongest arguments on both sides — concise, honest, no spin.",
    "Do not take sides. Do not hedge with phrases like 'many argue' or 'some believe'. State claims directly.",
    "Return only data matching the required schema.",
  ].join("\n");

  const user = JSON.stringify(
    {
      claim: topic.claim,
      framing: topic.framing ?? null,
      aiStanceOnClaim: topic.aiStance,
      outputRules: [
        "keyFacts: 3-4 objective, widely-agreed facts that give context (statistics, definitions, history). Each ≤180 chars.",
        "caseFor: 2-4 of the strongest arguments someone who SUPPORTS the claim could make. Each ≤200 chars. Punchy, evidence-based.",
        "caseAgainst: 2-4 of the strongest arguments someone who OPPOSES the claim could make. Each ≤200 chars. Punchy, evidence-based.",
        "No bullet-point formatting in the strings. No trailing punctuation other than a period.",
        "Prioritise breadth: each bullet should cover a distinct angle, not repeat the same point.",
      ],
    },
    null,
    2,
  );

  const response = await client.responses.parse({
    model: "gpt-5-mini",
    input: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    text: {
      format: zodTextFormat(BriefingSchema, "briefing"),
      verbosity: "low",
    },
    reasoning: { effort: "minimal" },
    tools: [],
  });

  const validation = BriefingSchema.safeParse(response.output_parsed);
  if (!validation.success) {
    console.warn("Briefing validation failed:", validation.error.flatten());
    return null;
  }
  return validation.data;
}

async function main() {
  for (const topic of topics) {
    // Upsert the topic itself.
    const existing = await prisma.topic.upsert({
      where: { id: topic.id },
      update: {
        claim: topic.claim,
        category: topic.category,
        aiStance: topic.aiStance,
        framing: topic.framing,
        isActive: true,
      },
      create: { ...topic, isActive: true },
    });
    console.log(`Seeded topic: ${topic.claim}`);

    // Generate and cache the briefing if not already present.
    if (!existing.briefing) {
      console.log("Generating briefing…");
      const briefing = await generateBriefing(topic);
      if (briefing) {
        await prisma.topic.update({
          where: { id: topic.id },
          data: { briefing },
        });
        console.log("Briefing stored.");
      }
    } else {
      console.log("Briefing already present, skipping generation.");
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

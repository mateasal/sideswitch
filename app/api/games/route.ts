import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  GenerationError,
  generateBriefing,
} from "@/lib/generate-turn";
import { getOpponentPersona } from "@/lib/personas";
import {
  BriefingSchema,
  StartGameInputSchema,
  STARTING_SCORE,
  type Briefing,
} from "@/lib/schemas";
import { slugifyWithSuffix } from "@/lib/slug";
import { getTodaysTopic, getTopicById, userStanceFor } from "@/lib/topics";

export async function POST(request: Request) {
  let body: unknown = {};

  try {
    const text = await request.text();
    body = text ? JSON.parse(text) : {};
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = StartGameInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const topic = parsed.data.topicId
      ? await getTopicById(parsed.data.topicId)
      : await getTodaysTopic();

    if (!topic || !topic.isActive) {
      return NextResponse.json(
        { error: "No topic is available to play right now." },
        { status: 404 },
      );
    }

    // Lazy-generate and cache the briefing the first time anyone plays this topic.
    let briefing = topic.briefing
      ? (BriefingSchema.safeParse(topic.briefing).data ?? null)
      : null;

    if (!briefing) {
      const gen = await generateBriefing({
        claim: topic.claim,
        aiStance: topic.aiStance,
        framing: topic.framing,
      });
      briefing = gen.result;
      await prisma.topic.update({
        where: { id: topic.id },
        data: { briefing: toPrismaJson(briefing) },
      });
    }

    const persona = getOpponentPersona(topic);
    const userStance = userStanceFor(topic.aiStance);

    const game = await prisma.game.create({
      data: {
        slug: slugifyWithSuffix(topic.claim),
        topicId: topic.id,
        userStance,
        persuasionScore: STARTING_SCORE,
        status: "in_progress",
      },
    });

    return NextResponse.json({
      slug: game.slug,
      topic: {
        id: topic.id,
        claim: topic.claim,
        category: topic.category,
        framing: topic.framing,
        aiStance: topic.aiStance,
        briefing,
      },
      userStance,
      persona: {
        code: persona.code,
        displayName: persona.displayName,
        shortLabel: persona.shortLabel,
      },
      persuasionScore: game.persuasionScore,
    });
  } catch (error) {
    console.error("Failed to start game", error);

    if (error instanceof GenerationError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.message.includes("OPENAI_API_KEY") ? 500 : 502 },
      );
    }

    return NextResponse.json(
      { error: "Failed to start game." },
      { status: 500 },
    );
  }
}

function toPrismaJson(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

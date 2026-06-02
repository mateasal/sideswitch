import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  GenerationError,
  generateTurn,
  generateVerdict,
} from "@/lib/generate-turn";
import { getOpponentPersona } from "@/lib/personas";
import type { ConversationEntry } from "@/lib/prompts";
import { isBlockedQuestion } from "@/lib/safety";
import {
  CONCEDE_THRESHOLD,
  MAX_TURNS,
  TurnInputSchema,
} from "@/lib/schemas";
import { safeTrim } from "@/lib/utils";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));

export async function POST(request: Request, context: RouteContext) {
  const { slug } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = TurnInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter an argument between 15 and 600 characters." },
      { status: 400 },
    );
  }

  const userArgument = safeTrim(parsed.data.userArgument);

  if (isBlockedQuestion(userArgument).blocked) {
    return NextResponse.json(
      { error: "That argument can't be submitted." },
      { status: 400 },
    );
  }

  try {
    const game = await prisma.game.findUnique({
      where: { slug },
      include: {
        topic: true,
        turns: { orderBy: { turnNumber: "asc" } },
      },
    });

    if (!game) {
      return NextResponse.json({ error: "Game not found." }, { status: 404 });
    }

    if (game.status === "completed") {
      return NextResponse.json(
        { error: "This game is already finished." },
        { status: 409 },
      );
    }

    const persona = getOpponentPersona(game.topic);
    const turnNumber = game.turns.length + 1;
    const currentScore = game.persuasionScore;

    const history: ConversationEntry[] = game.turns.flatMap((turn) => [
      { role: "user" as const, text: turn.userArgument },
      { role: "opponent" as const, text: turn.aiRebuttal },
    ]);

    const generation = await generateTurn({
      claim: game.topic.claim,
      framing: game.topic.framing,
      aiStance: game.topic.aiStance,
      userStance: game.userStance,
      persona,
      history,
      userArgument,
      turnNumber,
      currentScore,
    });

    const result = generation.result;
    const persuasionAfter = clamp(currentScore + result.persuasionDelta, 0, 100);
    const reachedThreshold =
      result.concede || persuasionAfter >= CONCEDE_THRESHOLD;
    const done = reachedThreshold || turnNumber >= MAX_TURNS;

    // Build the full conversation including this turn for the verdict call.
    let verdict: Awaited<ReturnType<typeof generateVerdict>> | null = null;
    if (done) {
      verdict = await generateVerdict({
        claim: game.topic.claim,
        aiStance: game.topic.aiStance,
        persona,
        history: [
          ...history,
          { role: "user", text: userArgument },
          { role: "opponent", text: result.rebuttal },
        ],
        finalScore: persuasionAfter,
        reachedThreshold,
      });
    }

    const updatedGame = await prisma.$transaction(async (tx) => {
      await tx.turn.create({
        data: {
          gameId: game.id,
          turnNumber,
          userArgument,
          aiRebuttal: result.rebuttal,
          persuasionDelta: result.persuasionDelta,
          persuasionAfter,
          feedback: toPrismaJson(result.feedback),
        },
      });

      return tx.game.update({
        where: { id: game.id },
        data: {
          persuasionScore: persuasionAfter,
          modelName: generation.modelName,
          modelVersion: generation.modelVersion,
          ...(done && verdict
            ? {
                status: "completed",
                finalScore: persuasionAfter,
                outcome: verdict.result.outcome,
                verdict: verdict.result.verdict,
                shareSummary: verdict.result.shareSummary,
                completedAt: new Date(),
              }
            : {}),
        },
        include: { turns: { orderBy: { turnNumber: "asc" } } },
      });
    });

    return NextResponse.json({
      done,
      turn: {
        turnNumber,
        userArgument,
        aiRebuttal: result.rebuttal,
        persuasionDelta: result.persuasionDelta,
        persuasionAfter,
        feedback: result.feedback,
      },
      game: {
        slug: game.slug,
        status: updatedGame.status,
        persuasionScore: updatedGame.persuasionScore,
        finalScore: updatedGame.finalScore,
        outcome: updatedGame.outcome,
        verdict: updatedGame.verdict,
        shareSummary: updatedGame.shareSummary,
        turnsPlayed: turnNumber,
        maxTurns: MAX_TURNS,
      },
    });
  } catch (error) {
    console.error("Failed to play turn", error);

    if (error instanceof GenerationError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.message.includes("OPENAI_API_KEY") ? 500 : 502 },
      );
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      "message" in error
    ) {
      const status =
        typeof error.status === "number" && error.status >= 400
          ? error.status
          : 502;
      const message =
        typeof error.message === "string" && error.message.length > 0
          ? error.message
          : "Failed to play turn.";
      return NextResponse.json({ error: message }, { status });
    }

    return NextResponse.json(
      { error: "Failed to play turn." },
      { status: 500 },
    );
  }
}

function toPrismaJson(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { GameBoard, type GameTurn } from "@/components/game-board";
import { prisma } from "@/lib/db";
import { getOpponentPersona } from "@/lib/personas";
import {
  BriefingSchema,
  CONCEDE_THRESHOLD,
  MAX_TURNS,
  type TurnFeedback,
} from "@/lib/schemas";

type PageProps = {
  params: Promise<{ slug: string }>;
};

async function getGame(slug: string) {
  return prisma.game.findUnique({
    where: { slug },
    include: {
      topic: true,
      turns: { orderBy: { turnNumber: "asc" } },
    },
  });
}

function appUrl(slug: string) {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return `${base.replace(/\/$/, "")}/play/${slug}`;
}

export default async function PlayPage({ params }: PageProps) {
  const { slug } = await params;
  const game = await getGame(slug);

  if (!game) {
    notFound();
  }

  const persona = getOpponentPersona(game.topic);
  const turns: GameTurn[] = game.turns.map((turn) => ({
    turnNumber: turn.turnNumber,
    userArgument: turn.userArgument,
    aiRebuttal: turn.aiRebuttal,
    persuasionDelta: turn.persuasionDelta,
    persuasionAfter: turn.persuasionAfter,
    feedback: turn.feedback as unknown as TurnFeedback,
  }));

  const briefing = game.topic.briefing
    ? BriefingSchema.safeParse(game.topic.briefing).data ?? null
    : null;

  return (
    <main className="min-h-screen px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <header className="space-y-2">
          <Link
            href="/"
            className="text-sm font-semibold text-accent hover:underline"
          >
            ← SideSwitch
          </Link>
          <h1 className="text-xl font-semibold leading-snug text-foreground">
            {game.topic.claim}
          </h1>
        </header>

        <GameBoard
          slug={game.slug}
          shareUrl={appUrl(game.slug)}
          claim={game.topic.claim}
          framing={game.topic.framing}
          category={game.topic.category}
          aiStance={game.topic.aiStance}
          userStance={game.userStance}
          persona={{
            displayName: persona.displayName,
            shortLabel: persona.shortLabel,
          }}
          maxTurns={MAX_TURNS}
          concedeThreshold={CONCEDE_THRESHOLD}
          initialScore={game.persuasionScore}
          initialStatus={game.status}
          initialTurns={turns}
          finalScore={game.finalScore}
          outcome={game.outcome}
          verdict={game.verdict}
          shareSummary={game.shareSummary}
          briefing={briefing}
        />
      </div>
    </main>
  );
}

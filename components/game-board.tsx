"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { BriefingCard } from "@/components/briefing-card";
import { ChatMessage } from "@/components/chat-message";
import { GameResult } from "@/components/game-result";
import { PersuasionMeter } from "@/components/persuasion-meter";
import { TurnFeedback } from "@/components/turn-feedback";
import type { Briefing, Outcome, TurnFeedback as Feedback } from "@/lib/schemas";

export type GameTurn = {
  turnNumber: number;
  userArgument: string;
  aiRebuttal: string;
  persuasionDelta: number;
  persuasionAfter: number;
  feedback: Feedback;
};

export type GameBoardProps = {
  slug: string;
  shareUrl: string;
  claim: string;
  framing: string | null;
  category: string;
  aiStance: string;
  userStance: string;
  persona: { displayName: string; shortLabel: string };
  maxTurns: number;
  concedeThreshold: number;
  initialScore: number;
  initialStatus: string;
  initialTurns: GameTurn[];
  finalScore: number | null;
  outcome: string | null;
  verdict: string | null;
  shareSummary: string | null;
  briefing?: Briefing | null;
};

function openingLine(aiStance: string) {
  const stance = aiStance === "for" ? "I'm for this" : "I'm against this";
  return `${stance}. You'll have to convince me otherwise — make your case.`;
}

export function GameBoard(props: GameBoardProps) {
  const [turns, setTurns] = useState<GameTurn[]>(props.initialTurns);
  const [score, setScore] = useState(props.initialScore);
  const [lastDelta, setLastDelta] = useState<number | null>(
    props.initialTurns.at(-1)?.persuasionDelta ?? null,
  );
  const [status, setStatus] = useState(props.initialStatus);
  const [result, setResult] = useState({
    finalScore: props.finalScore,
    outcome: props.outcome,
    verdict: props.verdict,
    shareSummary: props.shareSummary,
  });
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const done = status === "completed";
  const turnsPlayed = turns.length;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const argument = draft.trim();
    if (argument.length < 15) {
      setError("Make your argument a bit longer (at least 15 characters).");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/games/${props.slug}/turns`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userArgument: argument }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error ?? "Could not submit your argument.");
      }

      setTurns((prev) => [...prev, payload.turn]);
      setScore(payload.turn.persuasionAfter);
      setLastDelta(payload.turn.persuasionDelta);
      setDraft("");

      if (payload.done) {
        setStatus("completed");
        setResult({
          finalScore: payload.game.finalScore,
          outcome: payload.game.outcome,
          verdict: payload.game.verdict,
          shareSummary: payload.game.shareSummary,
        });
      }

      requestAnimationFrame(() =>
        endRef.current?.scrollIntoView({ behavior: "smooth" }),
      );
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Sticky status bar */}
      <Card className="sticky top-4 z-10 space-y-3 p-4 shadow-sm">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.12em] text-muted">
          <span>vs {props.persona.displayName}</span>
          <span>
            {done ? "Final" : `Turn ${Math.min(turnsPlayed + 1, props.maxTurns)} / ${props.maxTurns}`}
          </span>
        </div>
        <PersuasionMeter
          score={score}
          delta={lastDelta}
          threshold={props.concedeThreshold}
        />
      </Card>

      {/* Briefing — open before first turn, collapsed once the debate starts */}
      {props.briefing && !done ? (
        <BriefingCard
          briefing={props.briefing}
          userStance={props.userStance}
          category={props.category}
          defaultOpen={turns.length === 0}
        />
      ) : null}

      {/* Transcript */}
      <div className="space-y-4">
        <ChatMessage
          role="opponent"
          speaker={props.persona.displayName}
          text={openingLine(props.aiStance)}
        />

        {turns.map((turn) => (
          <div key={turn.turnNumber} className="space-y-3">
            <ChatMessage role="user" speaker="You" text={turn.userArgument} />
            <TurnFeedback feedback={turn.feedback} />
            <ChatMessage
              role="opponent"
              speaker={props.persona.displayName}
              text={turn.aiRebuttal}
            />
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {/* Result or input */}
      {done ? (
        <GameResult
          finalScore={result.finalScore ?? score}
          outcome={(result.outcome as Outcome | null) ?? null}
          verdict={result.verdict}
          shareSummary={result.shareSummary}
          shareUrl={props.shareUrl}
        />
      ) : (
        <Card className="space-y-3 p-4 shadow-sm">
          <form className="space-y-3" onSubmit={submit}>
            <Textarea
              value={draft}
              maxLength={600}
              disabled={loading}
              placeholder="Make your argument…"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (
                  (event.metaKey || event.ctrlKey) &&
                  event.key === "Enter" &&
                  !loading
                ) {
                  event.currentTarget.form?.requestSubmit();
                }
              }}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted">
                {draft.length}/600 · ⌘↵ to send
              </span>
              <Button type="submit" disabled={loading}>
                {loading ? "Thinking…" : "Send argument"}
              </Button>
            </div>
            {error ? (
              <p className="text-sm font-medium text-[#842f2f]">{error}</p>
            ) : null}
          </form>
        </Card>
      )}
    </div>
  );
}

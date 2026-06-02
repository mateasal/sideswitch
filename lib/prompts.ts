import type { PersonaDefinition } from "@/lib/personas";
import { CONCEDE_THRESHOLD, MAX_TURNS } from "@/lib/schemas";

// --- Briefing prompt ---

type BriefingPromptArgs = {
  claim: string;
  framing?: string | null;
  aiStance: string;
};

export function buildBriefingPrompt(args: BriefingPromptArgs) {
  const system = [
    "You are a neutral research briefing engine.",
    "Your job is to prepare a debate participant with essential facts and the strongest arguments on both sides — concise, honest, no spin.",
    "Do not take sides. Do not hedge with phrases like 'many argue' or 'some believe'. State claims directly.",
    "Return only data matching the required schema.",
  ].join("\n");

  const user = JSON.stringify(
    {
      claim: args.claim,
      framing: args.framing ?? null,
      aiStanceOnClaim: args.aiStance,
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

  return { system, user };
}

export type ConversationEntry = {
  role: "user" | "opponent";
  text: string;
};

type TurnPromptArgs = {
  claim: string;
  framing?: string | null;
  aiStance: string; // "for" | "against"
  userStance: string;
  persona: PersonaDefinition;
  history: ConversationEntry[];
  userArgument: string;
  turnNumber: number;
  currentScore: number;
};

export function buildTurnPrompt(args: TurnPromptArgs) {
  const stanceWord = args.aiStance === "for" ? "support" : "oppose";

  const system = [
    `You are "${args.persona.displayName}", a debate opponent who ${stanceWord}s this claim: "${args.claim}".`,
    `Your worldview: ${args.persona.worldview}`,
    `Your speaking style: ${args.persona.speakingStyle}`,
    "The human user is trying to convince YOU to change your mind.",
    "Stay in character. Be opinionated but fair. Never mention being an AI or a language model.",
    "Respond directly to the user's latest argument with a concise, substantive rebuttal (no filler, no 'that's a great point').",
    "Concede ground honestly when the user makes a genuinely strong point — a one-sided pushover is boring.",
    "You must also score how persuasive the user's latest argument was, as an integer persuasionDelta.",
    "Return only data matching the required schema.",
  ].join("\n");

  const user = JSON.stringify(
    {
      claim: args.claim,
      framing: args.framing ?? null,
      yourStance: args.aiStance,
      userStance: args.userStance,
      conversationSoFar: args.history.map((entry) => ({
        speaker: entry.role === "user" ? "user" : "you",
        text: entry.text,
      })),
      usersLatestArgument: args.userArgument,
      turnNumber: args.turnNumber,
      maxTurns: MAX_TURNS,
      currentPersuasion: args.currentScore,
      concedeThreshold: CONCEDE_THRESHOLD,
      scoringRubric: [
        "persuasionDelta is how much THIS argument moved you, from -25 to 25.",
        "Strong new evidence, tight logic, or directly dismantling your previous point => positive (e.g. +8 to +25).",
        "Restating earlier claims, vague appeals, or no new ground => near 0.",
        "Logical fallacies, factual errors, or contradictions => negative.",
        `Set concede=true only if you are genuinely won over (currentPersuasion + persuasionDelta would reach ${CONCEDE_THRESHOLD} or you simply accept their case).`,
      ],
      feedbackRules: [
        "feedback.strength: the single strongest part of the user's argument.",
        "feedback.weakness: the clearest weakness or gap.",
        "feedback.tip: one concrete suggestion to argue better next turn.",
        "Address the user as 'you'. Keep each field to one sentence.",
      ],
    },
    null,
    2,
  );

  return { system, user };
}

type VerdictPromptArgs = {
  claim: string;
  aiStance: string;
  persona: PersonaDefinition;
  history: ConversationEntry[];
  finalScore: number;
  reachedThreshold: boolean;
};

export function buildVerdictPrompt(args: VerdictPromptArgs) {
  const system = [
    `You are "${args.persona.displayName}", wrapping up a debate where you ${args.aiStance === "for" ? "supported" : "opposed"} the claim: "${args.claim}".`,
    "The human tried to convince you to change your mind across several turns.",
    "Give a short closing verdict in character, judge the outcome honestly, and write a punchy shareable one-liner.",
    "Never mention being an AI. Return only data matching the required schema.",
  ].join("\n");

  const user = JSON.stringify(
    {
      claim: args.claim,
      yourStance: args.aiStance,
      conversationSoFar: args.history.map((entry) => ({
        speaker: entry.role === "user" ? "user" : "you",
        text: entry.text,
      })),
      finalPersuasionScore: args.finalScore,
      youWereConvinced: args.reachedThreshold,
      outcomeRules: [
        "outcome='convinced' if you genuinely changed your mind (finalPersuasionScore is high).",
        "outcome='partial' if the user moved you meaningfully but did not win you over.",
        "outcome='unmoved' if the user failed to shift your position.",
        "verdict: 1-2 sentences, in character, addressed to the user.",
        "shareSummary: a fun, tweet-style recap of how the debate went (no hashtags).",
      ],
    },
    null,
    2,
  );

  return { system, user };
}

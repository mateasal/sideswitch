import { z } from "zod";

// --- Game constants ---
export const MAX_TURNS = 5;
export const CONCEDE_THRESHOLD = 85;
export const STARTING_SCORE = 50;

export const STANCES = ["for", "against"] as const;
export type Stance = (typeof STANCES)[number];

export const OUTCOMES = ["convinced", "partial", "unmoved"] as const;
export type Outcome = (typeof OUTCOMES)[number];

// --- API input schemas ---
export const StartGameInputSchema = z
  .object({
    topicId: z.string().min(1).optional(),
  })
  .strict();

export type StartGameInput = z.infer<typeof StartGameInputSchema>;

export const TurnInputSchema = z
  .object({
    userArgument: z.string().trim().min(15).max(600),
  })
  .strict();

export type TurnInput = z.infer<typeof TurnInputSchema>;

// --- LLM structured-output schemas ---
export const TurnFeedbackSchema = z
  .object({
    strength: z.string().min(5).max(200),
    weakness: z.string().min(5).max(200),
    tip: z.string().min(5).max(200),
  })
  .strict();

export type TurnFeedback = z.infer<typeof TurnFeedbackSchema>;

export const TurnResultSchema = z
  .object({
    rebuttal: z.string().min(40).max(500),
    persuasionDelta: z.number().int().min(-25).max(25),
    concede: z.boolean(),
    feedback: TurnFeedbackSchema,
  })
  .strict();

export type TurnResult = z.infer<typeof TurnResultSchema>;

export const FinalVerdictSchema = z
  .object({
    verdict: z.string().min(20).max(300),
    outcome: z.enum(OUTCOMES),
    shareSummary: z.string().min(30).max(180),
  })
  .strict();

export type FinalVerdict = z.infer<typeof FinalVerdictSchema>;

// --- Pre-game briefing schema ---
export const BriefingSchema = z
  .object({
    // 2-5 objective, widely-agreed facts about the topic.
    keyFacts: z.array(z.string().min(5).max(180)).min(2).max(5),
    // 2-4 strongest arguments a supporter of the claim could make.
    caseFor: z.array(z.string().min(5).max(200)).min(2).max(4),
    // 2-4 strongest arguments an opponent of the claim could make.
    caseAgainst: z.array(z.string().min(5).max(200)).min(2).max(4),
  })
  .strict();

export type Briefing = z.infer<typeof BriefingSchema>;

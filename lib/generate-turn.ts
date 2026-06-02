import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { ResponseCreateParamsNonStreaming } from "openai/resources/responses/responses";
import type { z } from "zod";
import type { PersonaDefinition } from "@/lib/personas";
import {
  buildBriefingPrompt,
  buildTurnPrompt,
  buildVerdictPrompt,
  type ConversationEntry,
} from "@/lib/prompts";
import {
  BriefingSchema,
  FinalVerdictSchema,
  TurnResultSchema,
  type Briefing,
  type FinalVerdict,
  type TurnResult,
} from "@/lib/schemas";

export const MODEL_NAME = "gpt-5-mini";

export class GenerationError extends Error {
  constructor(
    message: string,
    public readonly causeInfo?: unknown,
  ) {
    super(message);
    this.name = "GenerationError";
  }
}

export type GenerationEnvelope<T> = {
  result: T;
  requestPayload: Record<string, unknown>;
  responsePayload: unknown;
  latencyMs: number;
  modelName: string;
  modelVersion: string | null;
};

export type GenerateTurnArgs = {
  claim: string;
  framing?: string | null;
  aiStance: string;
  userStance: string;
  persona: PersonaDefinition;
  history: ConversationEntry[];
  userArgument: string;
  turnNumber: number;
  currentScore: number;
};

export async function generateTurn(
  args: GenerateTurnArgs,
): Promise<GenerationEnvelope<TurnResult>> {
  const prompt = buildTurnPrompt(args);
  return runStructured(prompt, TurnResultSchema, "turn_result");
}

export type GenerateBriefingArgs = {
  claim: string;
  aiStance: string;
  framing?: string | null;
};

export async function generateBriefing(
  args: GenerateBriefingArgs,
): Promise<GenerationEnvelope<Briefing>> {
  const prompt = buildBriefingPrompt(args);
  return runStructured(prompt, BriefingSchema, "briefing");
}

export type GenerateVerdictArgs = {
  claim: string;
  aiStance: string;
  persona: PersonaDefinition;
  history: ConversationEntry[];
  finalScore: number;
  reachedThreshold: boolean;
};

export async function generateVerdict(
  args: GenerateVerdictArgs,
): Promise<GenerationEnvelope<FinalVerdict>> {
  const prompt = buildVerdictPrompt(args);
  return runStructured(prompt, FinalVerdictSchema, "final_verdict");
}

async function runStructured<T>(
  prompt: { system: string; user: string },
  schema: z.ZodType<T>,
  formatName: string,
): Promise<GenerationEnvelope<T>> {
  const openai = getOpenAIClient();

  const requestPayload = {
    model: MODEL_NAME,
    input: [
      { role: "system", content: prompt.system },
      { role: "user", content: prompt.user },
    ],
    text: {
      format: zodTextFormat(schema, formatName),
      verbosity: "low",
    },
    reasoning: { effort: "minimal" },
    tools: [],
  } satisfies ResponseCreateParamsNonStreaming;

  const startedAt = Date.now();
  const response = await openai.responses.parse(requestPayload);
  const latencyMs = Date.now() - startedAt;

  const validation = schema.safeParse(response.output_parsed);

  if (!validation.success) {
    throw new GenerationError("Model output failed schema validation.", {
      requestPayload,
      response,
      validationError: validation.error,
    });
  }

  return {
    result: validation.data,
    requestPayload,
    responsePayload: response,
    latencyMs,
    modelName: MODEL_NAME,
    modelVersion: response.model ?? null,
  };
}

function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new GenerationError("OPENAI_API_KEY is not configured.");
  }

  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

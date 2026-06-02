import type { Briefing, FinalVerdict, TurnResult } from "@/lib/schemas";

export const validTurnResult: TurnResult = {
  rebuttal:
    "Productivity gains in pilots often come from cutting meetings, not from the extra day off — that won't translate to factory or care work.",
  persuasionDelta: 8,
  concede: false,
  feedback: {
    strength: "You cited concrete pilot results, which is hard to wave away.",
    weakness: "You didn't address jobs that can't compress their hours.",
    tip: "Next turn, name a sector where it clearly fails and explain why that's an exception.",
  },
};

export const validFinalVerdict: FinalVerdict = {
  verdict:
    "You moved me on knowledge work, but I still don't buy it as a universal standard.",
  outcome: "partial",
  shareSummary:
    "Argued for the four-day week and dragged the skeptic halfway across the line before time ran out.",
};

export const validBriefing: Briefing = {
  keyFacts: [
    "Four-day workweek trials typically keep pay the same while reducing hours from 40 to around 32.",
    "Large pilots in Iceland, the UK, and Spain reported maintained or improved productivity in most cases.",
    "Roughly 20-40% of jobs require continuous coverage and cannot simply compress hours without extra staff.",
  ],
  caseFor: [
    "Compressed schedules force efficiency by cutting low-value meetings and focusing tasks, preserving output.",
    "Improved wellbeing reduces absenteeism and turnover, lowering hiring and training costs for employers.",
    "Pilots across diverse firms show equal or higher productivity, shifting the burden of proof to opponents.",
  ],
  caseAgainst: [
    "Jobs requiring 24/7 coverage cannot compress hours without hiring more staff or cutting service levels.",
    "Same pay for fewer hours raises labor costs per unit of output where productivity cannot be maintained.",
    "Broad mandates risk disrupting industries with tight margins or variable demand cycles.",
  ],
};

export const sampleTopic = {
  id: "topic_1",
  claim: "A four-day work week should become the standard.",
  category: "work",
  aiStance: "against",
  framing: null as string | null,
  briefing: null as unknown,
  isActive: true,
};

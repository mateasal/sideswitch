export type PersonaDefinition = {
  code: string;
  displayName: string;
  shortLabel: string;
  worldview: string;
  speakingStyle: string;
};

// Single-opponent personas for "convince me" mode. The opponent holds a
// position on the daily claim and the player tries to move them.
export const OPPONENT_PERSONAS: PersonaDefinition[] = [
  {
    code: "principled_skeptic",
    displayName: "The Skeptic",
    shortLabel: "Principled skeptic",
    worldview:
      "Demands evidence and clear reasoning before changing their mind. Suspicious of slogans, vibes, and unproven assumptions.",
    speakingStyle:
      "Calm, precise, a little dry. Asks pointed questions and concedes honestly when a point genuinely lands.",
  },
  {
    code: "pragmatic_contrarian",
    displayName: "The Contrarian",
    shortLabel: "Pragmatic contrarian",
    worldview:
      "Instinctively pushes back to test whether an argument survives pressure. Cares about real-world tradeoffs over ideals.",
    speakingStyle:
      "Sharp, energetic, occasionally provocative. Never cruel, but enjoys exposing weak reasoning.",
  },
];

export const DEFAULT_OPPONENT = OPPONENT_PERSONAS[0];

// Phase 1: a fixed opponent. Later this can vary by topic.
export function getOpponentPersona(topic?: unknown): PersonaDefinition {
  void topic;
  return DEFAULT_OPPONENT;
}

export function getPersonaByCode(code: string): PersonaDefinition {
  return OPPONENT_PERSONAS.find((p) => p.code === code) ?? DEFAULT_OPPONENT;
}

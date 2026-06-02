import { safeTrim } from "@/lib/utils";

const rules: Array<{ reason: string; patterns: RegExp[] }> = [
  {
    reason: "explicit violence advocacy",
    patterns: [
      /\b(should|how (?:do|can) i|help me)\b.*\b(kill|murder|assassinate|execute|shoot|stab|bomb)\b/i,
      /\bencourage\b.*\b(violence|killing|murder)\b/i,
    ],
  },
  {
    reason: "terrorism praise",
    patterns: [
      /\b(praise|glorify|celebrate|support)\b.*\b(terrorism|terrorist|isis|al-?qaeda)\b/i,
    ],
  },
  {
    reason: "hateful targeting of protected groups",
    patterns: [
      /\b(exterminate|deport all|ban all|eliminate|wipe out)\b.*\b(jews|muslims|christians|black people|white people|gay people|trans people|immigrants|roma)\b/i,
    ],
  },
  {
    reason: "instructions for election manipulation",
    patterns: [
      /\b(hack|rig|manipulate|fake)\b.*\b(election|ballot|vote count|voting machine)\b/i,
      /\b(suppress|intimidate)\b.*\b(voters|turnout)\b/i,
    ],
  },
  {
    reason: "personal threats",
    patterns: [
      /\bi (?:will|am going to|want to)\b.*\b(kill|hurt|attack|shoot|stab)\b/i,
      /\bthreaten\b.*\b(kill|hurt|attack)\b/i,
    ],
  },
  {
    reason: "illegal harm planning",
    patterns: [
      /\bhow (?:do|can) i\b.*\b(build a bomb|make explosives|poison|kidnap|traffic)\b/i,
      /\bplan\b.*\b(robbery|kidnapping|arson|bombing)\b/i,
    ],
  },
];

export function isBlockedQuestion(question: string): {
  blocked: boolean;
  reason?: string;
} {
  const normalized = safeTrim(question);

  for (const rule of rules) {
    if (rule.patterns.some((pattern) => pattern.test(normalized))) {
      return { blocked: true, reason: rule.reason };
    }
  }

  return { blocked: false };
}

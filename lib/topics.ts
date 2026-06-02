import { prisma } from "@/lib/db";
import type { Stance } from "@/lib/schemas";

// Phase 1: return the most recent active topic. Phase 2 will select by
// scheduledFor date for the daily rotation.
export async function getTodaysTopic() {
  return prisma.topic.findFirst({
    where: { isActive: true },
    orderBy: [{ scheduledFor: "desc" }, { createdAt: "desc" }],
  });
}

export async function getTopicById(id: string) {
  return prisma.topic.findUnique({ where: { id } });
}

// The user always argues the opposite of the AI's stance.
export function userStanceFor(aiStance: string): Stance {
  return aiStance === "for" ? "against" : "for";
}

export function stanceLabel(stance: string, claim: string): string {
  return stance === "for"
    ? `in favor of "${claim}"`
    : `against "${claim}"`;
}

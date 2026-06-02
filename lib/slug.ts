import { randomBytes } from "crypto";

export function slugifyWithSuffix(question: string): string {
  const base = question
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72)
    .replace(/-+$/g, "");

  const suffix = randomBytes(3).toString("hex");
  return `${base || "debate"}-${suffix}`;
}

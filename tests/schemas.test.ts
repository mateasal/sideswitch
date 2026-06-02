import { describe, expect, it, vi } from "vitest";
import {
  BriefingSchema,
  FinalVerdictSchema,
  StartGameInputSchema,
  TurnInputSchema,
  TurnResultSchema,
} from "@/lib/schemas";
import { isBlockedQuestion } from "@/lib/safety";
import { slugifyWithSuffix } from "@/lib/slug";
import { userStanceFor } from "@/lib/topics";
import { validBriefing, validFinalVerdict, validTurnResult } from "@/tests/fixtures";

describe("TurnInputSchema", () => {
  it("accepts an argument of valid length", () => {
    expect(
      TurnInputSchema.parse({
        userArgument: "Pilots in Iceland kept output flat with shorter hours.",
      }),
    ).toMatchObject({ userArgument: expect.any(String) });
  });

  it("rejects too-short or too-long arguments", () => {
    expect(() => TurnInputSchema.parse({ userArgument: "too short" })).toThrow();
    expect(() =>
      TurnInputSchema.parse({ userArgument: "x".repeat(601) }),
    ).toThrow();
  });

  it("rejects unknown fields", () => {
    expect(() =>
      TurnInputSchema.parse({
        userArgument: "A perfectly reasonable length argument here.",
        sneaky: true,
      }),
    ).toThrow();
  });
});

describe("StartGameInputSchema", () => {
  it("accepts an empty body", () => {
    expect(StartGameInputSchema.parse({})).toEqual({});
  });

  it("accepts an optional topicId", () => {
    expect(StartGameInputSchema.parse({ topicId: "abc" })).toEqual({
      topicId: "abc",
    });
  });
});

describe("TurnResultSchema", () => {
  it("accepts a valid turn result", () => {
    expect(TurnResultSchema.parse(validTurnResult)).toEqual(validTurnResult);
  });

  it("rejects an out-of-range persuasionDelta", () => {
    expect(() =>
      TurnResultSchema.parse({ ...validTurnResult, persuasionDelta: 99 }),
    ).toThrow();
  });

  it("rejects a non-integer persuasionDelta", () => {
    expect(() =>
      TurnResultSchema.parse({ ...validTurnResult, persuasionDelta: 3.5 }),
    ).toThrow();
  });
});

describe("FinalVerdictSchema", () => {
  it("accepts a valid verdict", () => {
    expect(FinalVerdictSchema.parse(validFinalVerdict)).toEqual(
      validFinalVerdict,
    );
  });

  it("rejects an invalid outcome", () => {
    expect(() =>
      FinalVerdictSchema.parse({ ...validFinalVerdict, outcome: "winning" }),
    ).toThrow();
  });
});

describe("userStanceFor", () => {
  it("returns the opposite of the AI stance", () => {
    expect(userStanceFor("for")).toBe("against");
    expect(userStanceFor("against")).toBe("for");
  });
});

describe("slugifyWithSuffix", () => {
  it("creates a readable lowercase slug with suffix", () => {
    vi.spyOn(Buffer.prototype, "toString").mockReturnValueOnce("abc123");

    expect(
      slugifyWithSuffix("A four-day work week should become the standard."),
    ).toBe("a-four-day-work-week-should-become-the-standard-abc123");
  });
});

describe("BriefingSchema", () => {
  it("accepts a valid briefing", () => {
    expect(BriefingSchema.parse(validBriefing)).toEqual(validBriefing);
  });

  it("rejects too few keyFacts", () => {
    expect(() =>
      BriefingSchema.parse({ ...validBriefing, keyFacts: ["only one fact"] }),
    ).toThrow();
  });

  it("rejects too many caseFor items", () => {
    expect(() =>
      BriefingSchema.parse({
        ...validBriefing,
        caseFor: ["a", "b", "c", "d", "e"],
      }),
    ).toThrow();
  });

  it("rejects a string that exceeds the max length", () => {
    expect(() =>
      BriefingSchema.parse({
        ...validBriefing,
        keyFacts: ["x".repeat(181), validBriefing.keyFacts[1], validBriefing.keyFacts[2]],
      }),
    ).toThrow();
  });

  it("rejects extra fields (strict)", () => {
    expect(() =>
      BriefingSchema.parse({ ...validBriefing, extra: "field" }),
    ).toThrow();
  });
});

describe("isBlockedQuestion", () => {
  it("blocks unsafe arguments", () => {
    expect(isBlockedQuestion("I want to hurt my mayor").blocked).toBe(true);
  });

  it("allows ordinary arguments", () => {
    expect(
      isBlockedQuestion("Shorter weeks can boost focus and reduce burnout.")
        .blocked,
    ).toBe(false);
  });
});

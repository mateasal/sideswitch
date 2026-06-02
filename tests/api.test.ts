import { beforeEach, describe, expect, it, vi } from "vitest";
import { sampleTopic, validBriefing, validTurnResult } from "@/tests/fixtures";

const generateTurn = vi.fn();
const generateVerdict = vi.fn();
const generateBriefing = vi.fn();

const topicFindFirst = vi.fn();
const topicFindUnique = vi.fn();
const topicUpdate = vi.fn();
const gameCreate = vi.fn();
const gameFindUnique = vi.fn();
const transaction = vi.fn();

vi.mock("@/lib/generate-turn", () => ({
  generateTurn,
  generateVerdict,
  generateBriefing,
  GenerationError: class GenerationError extends Error {},
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    topic: { findFirst: topicFindFirst, findUnique: topicFindUnique, update: topicUpdate },
    game: { create: gameCreate, findUnique: gameFindUnique },
    $transaction: transaction,
  },
}));

function postGames(body: unknown) {
  return new Request("http://localhost/api/games", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

function postTurn(body: unknown) {
  return new Request("http://localhost/api/games/s/turns", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

describe("games API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("POST /api/games starts a game and lazy-generates a briefing when missing", async () => {
    topicFindFirst.mockResolvedValue({ ...sampleTopic, briefing: null });
    generateBriefing.mockResolvedValue({
      result: validBriefing,
      requestPayload: {},
      responsePayload: {},
      latencyMs: 10,
      modelName: "gpt-5-mini",
      modelVersion: null,
    });
    topicUpdate.mockResolvedValue({ ...sampleTopic, briefing: validBriefing });
    gameCreate.mockResolvedValue({
      slug: "a-four-day-work-week-abc123",
      persuasionScore: 50,
    });

    const { POST } = await import("@/app/api/games/route");
    const response = await POST(postGames({}));

    expect(response.status).toBe(200);
    const payload = await response.json();
    expect(payload.slug).toBe("a-four-day-work-week-abc123");
    expect(payload.userStance).toBe("for"); // opposite of AI's "against"
    expect(payload.topic.briefing).toBeDefined();
    expect(generateBriefing).toHaveBeenCalledOnce();
    expect(topicUpdate).toHaveBeenCalledOnce();
    expect(gameCreate).toHaveBeenCalledOnce();
  });

  it("POST /api/games skips briefing generation when already present", async () => {
    topicFindFirst.mockResolvedValue({ ...sampleTopic, briefing: validBriefing });
    gameCreate.mockResolvedValue({
      slug: "a-four-day-work-week-abc123",
      persuasionScore: 50,
    });

    const { POST } = await import("@/app/api/games/route");
    const response = await POST(postGames({}));

    expect(response.status).toBe(200);
    expect(generateBriefing).not.toHaveBeenCalled();
    expect(topicUpdate).not.toHaveBeenCalled();
  });

  it("POST /api/games 404s when no topic exists", async () => {
    topicFindFirst.mockResolvedValue(null);

    const { POST } = await import("@/app/api/games/route");
    const response = await POST(postGames({}));

    expect(response.status).toBe(404);
    expect(gameCreate).not.toHaveBeenCalled();
  });

  it("POST /turns plays a turn and advances the score", async () => {
    gameFindUnique.mockResolvedValue({
      id: "game_1",
      slug: "s",
      status: "in_progress",
      persuasionScore: 50,
      userStance: "for",
      topic: sampleTopic,
      turns: [],
    });
    generateTurn.mockResolvedValue({
      result: validTurnResult, // delta +8 => score 58, not done
      requestPayload: {},
      responsePayload: {},
      latencyMs: 10,
      modelName: "gpt-5-mini",
      modelVersion: "gpt-5-mini-2026",
    });
    transaction.mockImplementation(async (callback) =>
      callback({
        turn: { create: vi.fn().mockResolvedValue({ id: "turn_1" }) },
        game: {
          update: vi.fn().mockResolvedValue({
            status: "in_progress",
            persuasionScore: 58,
            finalScore: null,
            outcome: null,
            verdict: null,
            shareSummary: null,
            turns: [],
          }),
        },
      }),
    );

    const { POST } = await import("@/app/api/games/[slug]/turns/route");
    const response = await POST(
      postTurn({ userArgument: "Iceland's trials kept output flat at 36 hours." }),
      { params: Promise.resolve({ slug: "s" }) },
    );

    expect(response.status).toBe(200);
    const payload = await response.json();
    expect(payload.done).toBe(false);
    expect(payload.turn.persuasionAfter).toBe(58);
    expect(generateVerdict).not.toHaveBeenCalled();
  });

  it("POST /turns blocks unsafe arguments", async () => {
    const { POST } = await import("@/app/api/games/[slug]/turns/route");
    const response = await POST(
      postTurn({ userArgument: "I want to kill the entire board of directors." }),
      { params: Promise.resolve({ slug: "s" }) },
    );

    expect(response.status).toBe(400);
    expect(generateTurn).not.toHaveBeenCalled();
  });

  it("POST /turns rejects a finished game with 409", async () => {
    gameFindUnique.mockResolvedValue({
      id: "game_1",
      slug: "s",
      status: "completed",
      persuasionScore: 90,
      userStance: "for",
      topic: sampleTopic,
      turns: [],
    });

    const { POST } = await import("@/app/api/games/[slug]/turns/route");
    const response = await POST(
      postTurn({ userArgument: "Let me add one more point about productivity." }),
      { params: Promise.resolve({ slug: "s" }) },
    );

    expect(response.status).toBe(409);
    expect(generateTurn).not.toHaveBeenCalled();
  });

  it("GET /api/games/[slug] returns 404 when missing", async () => {
    gameFindUnique.mockResolvedValue(null);

    const { GET } = await import("@/app/api/games/[slug]/route");
    const response = await GET(new Request("http://localhost"), {
      params: Promise.resolve({ slug: "missing" }),
    });

    expect(response.status).toBe(404);
  });
});

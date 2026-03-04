import { describe, expect, it } from "vitest";
import { analyzeEmotionPayload } from "@/app/api/emotion/analyze/route";
import { createEmotionVector } from "@/src/features/emotion/domain/blend";

describe("POST /api/emotion/analyze", () => {
  it("returns 400 on empty text", async () => {
    const result = await analyzeEmotionPayload({ text: "   " });
    expect(result.status).toBe(400);
    expect("error" in result.body).toBe(true);
  });

  it("returns schema-compliant response on valid text", async () => {
    const result = await analyzeEmotionPayload(
      { text: "I feel calm and focused.", mode: "auto" },
      {
        analyzeCloud: async () => createEmotionVector({ neutral: 1 }, 0.78),
        now: () => 100,
        createId: () => "test-id-1",
      },
    );

    expect(result.status).toBe(200);
    if (!("vector" in result.body)) {
      throw new Error("Expected vector response body");
    }

    expect(result.body.vector.primary).toBe("neutral");
    expect(result.body.requestId).toBe("test-id-1");
  });

  it("falls back when cloud analyzer throws", async () => {
    const result = await analyzeEmotionPayload(
      { text: "I am shocked and scared.", mode: "auto" },
      {
        analyzeCloud: async () => {
          throw new Error("timeout");
        },
      },
    );

    expect(result.status).toBe(200);
    if (!("vector" in result.body)) {
      throw new Error("Expected vector response body");
    }

    expect(result.body.source).toBe("heuristic");
    expect(["fear", "surprise", "neutral"]).toContain(result.body.vector.primary);
  });
});

import { describe, expect, it } from "vitest";
import { createEmotionVector, isFiniteWorldParams } from "@/src/features/emotion/domain/blend";
import { resolveWorldParams } from "@/src/scene/director/EmotionDirector";

describe("EmotionDirector", () => {
  it("returns deterministic params for same input", () => {
    const vector = createEmotionVector({ joy: 0.5, surprise: 0.5 }, 0.74);

    const first = resolveWorldParams(vector, "high", false, false);
    const second = resolveWorldParams(vector, "high", false, false);

    expect(first).toEqual(second);
  });

  it("does not emit invalid numeric values", () => {
    const vector = createEmotionVector({ anger: 0.9, fear: 0.1 }, 0.92);
    const params = resolveWorldParams(vector, "balanced", false, false);

    expect(isFiniteWorldParams(params)).toBe(true);
  });
});

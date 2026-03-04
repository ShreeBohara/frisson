import { describe, expect, it } from "vitest";
import { createEmotionVector, normalizeWeights } from "@/src/features/emotion/domain/blend";

describe("normalizeWeights", () => {
  it("normalizes arbitrary weights to sum 1", () => {
    const normalized = normalizeWeights({
      joy: 3,
      sadness: 2,
      fear: 5,
    });

    const sum = Object.values(normalized).reduce((total, value) => total + value, 0);
    expect(sum).toBeCloseTo(1, 5);
    expect(normalized.fear).toBeGreaterThan(normalized.sadness);
  });

  it("falls back to neutral if all weights are invalid", () => {
    const normalized = normalizeWeights({
      joy: Number.NaN,
      sadness: -1,
    });

    expect(normalized.neutral).toBe(1);
    expect(normalized.joy).toBe(0);
    expect(normalized.anger).toBe(0);
  });
});

describe("createEmotionVector", () => {
  it("creates a stable dominant emotion", () => {
    const vector = createEmotionVector({ joy: 0.7, fear: 0.3 }, 0.88);
    expect(vector.primary).toBe("joy");
    expect(vector.secondary).toBe("fear");
    expect(vector.confidence).toBeCloseTo(0.88, 2);
  });
});

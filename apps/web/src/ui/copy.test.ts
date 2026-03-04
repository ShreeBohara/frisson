import { describe, expect, it } from "vitest";
import {
  emotionLabelMap,
  formatEmotionLabel,
  formatStatusMeta,
  qualityLabelMap,
  sourceLabelMap,
} from "@/src/ui/copy";

describe("ui copy labels", () => {
  it("maps emotion labels to canonical title case", () => {
    expect(emotionLabelMap).toEqual({
      joy: "Joy",
      sadness: "Sadness",
      anger: "Anger",
      fear: "Fear",
      surprise: "Surprise",
      neutral: "Neutral",
    });

    expect(formatEmotionLabel("joy")).toBe("Joy");
    expect(formatEmotionLabel("neutral")).toBe("Neutral");
  });

  it("maps source labels", () => {
    expect(sourceLabelMap).toEqual({
      openai: "Cloud AI",
      local: "On-device",
      heuristic: "Quick estimate",
    });
  });

  it("maps quality labels", () => {
    expect(qualityLabelMap).toEqual({
      ultra: "Ultra",
      high: "High",
      balanced: "Balanced",
      low: "Low",
    });
  });
});

describe("formatStatusMeta", () => {
  it("rounds latency to nearest millisecond", () => {
    expect(formatStatusMeta("openai", 12.6)).toBe("Cloud AI in 13 ms");
    expect(formatStatusMeta("heuristic", 2.49)).toBe("Quick estimate in 2 ms");
  });

  it("clamps negative latency to zero", () => {
    expect(formatStatusMeta("local", -9.2)).toBe("On-device in 0 ms");
  });
});

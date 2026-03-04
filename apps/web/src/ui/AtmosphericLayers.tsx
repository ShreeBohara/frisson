"use client";

import { motion } from "motion/react";
import type { ReactElement } from "react";

type AtmosphericLayersProps = {
  accent: string;
  bgA: string;
  bgB: string;
  reducedMotion: boolean;
};

const blendWithAlpha = (hex: string, alpha: number): string => {
  const normalized = hex.replace("#", "");
  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((ch) => `${ch}${ch}`)
          .join("")
      : normalized;

  return `#${full}${Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, "0")}`;
};

export const AtmosphericLayers = ({
  accent,
  bgA,
  bgB,
  reducedMotion,
}: AtmosphericLayersProps): ReactElement => (
  <div aria-hidden className="atmosphere-layer-wrap">
    <motion.div
      animate={
        reducedMotion
          ? { opacity: 0.34 }
          : {
              rotate: 360,
              x: [0, 18, -10, 0],
              y: [0, -12, 9, 0],
            }
      }
      className="atmosphere-layer layer-a"
      style={{
        background: `radial-gradient(circle at 34% 36%, ${blendWithAlpha(accent, 0.14)} 0%, ${blendWithAlpha(bgB, 0.1)} 43%, transparent 74%)`,
      }}
      transition={
        reducedMotion
          ? { duration: 0.15 }
          : {
              duration: 38,
              ease: "linear",
              repeat: Number.POSITIVE_INFINITY,
            }
      }
    />

    <motion.div
      animate={
        reducedMotion
          ? { opacity: 0.3 }
          : {
              rotate: -360,
              x: [0, -14, 10, 0],
              y: [0, 12, -9, 0],
            }
      }
      className="atmosphere-layer layer-b"
      style={{
        background: `radial-gradient(circle at 62% 54%, ${blendWithAlpha(bgA, 0.18)} 0%, ${blendWithAlpha(accent, 0.08)} 38%, transparent 76%)`,
      }}
      transition={
        reducedMotion
          ? { duration: 0.15 }
          : {
              duration: 46,
              ease: "linear",
              repeat: Number.POSITIVE_INFINITY,
            }
      }
    />
  </div>
);

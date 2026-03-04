"use client";

import { motion } from "motion/react";
import type { ReactElement } from "react";
import { emotionEmoji } from "@/src/features/emotion/domain/presets";
import type { EmotionSource, EmotionVector } from "@/src/features/emotion/domain/types";
import { formatEmotionLabel, formatStatusMeta } from "@/src/ui/copy";

type EmotionHUDProps = {
  vector: EmotionVector;
  source: EmotionSource;
  latencyMs: number;
  accentColor: string;
};

export const EmotionHUD = ({
  vector,
  source,
  latencyMs,
  accentColor,
}: EmotionHUDProps): ReactElement => (
  <motion.section
    animate={{ opacity: 1, y: 0 }}
    className="dock-status"
    data-testid="emotion-hud"
    initial={{ opacity: 0, y: 8 }}
    transition={{ duration: 0.2 }}
  >
    <p className="dock-status-main">
      <span aria-hidden>{emotionEmoji[vector.primary]}</span>
      <span className="status-primary">{formatEmotionLabel(vector.primary)}</span>
      {vector.secondary ? (
        <span className="status-secondary">+ {formatEmotionLabel(vector.secondary)}</span>
      ) : null}
    </p>

    <div
      className="dock-confidence-rail"
      role="progressbar"
      aria-valuemax={1}
      aria-valuemin={0}
      aria-valuenow={vector.confidence}
    >
      <span
        style={{
          background: `linear-gradient(90deg, color-mix(in srgb, ${accentColor} 75%, #d7f2ff), color-mix(in srgb, ${accentColor} 58%, #ffffff))`,
          width: `${Math.round(vector.confidence * 100)}%`,
        }}
      />
    </div>

    <p className="dock-status-meta" data-testid="status-meta">
      {formatStatusMeta(source, latencyMs)}
    </p>
  </motion.section>
);

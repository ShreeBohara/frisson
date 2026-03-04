"use client";

import { motion } from "motion/react";
import type { ReactElement } from "react";
import { emotionEmoji } from "@/src/features/emotion/domain/presets";
import type { EmotionHistoryItem } from "@/src/features/emotion/domain/types";
import { formatEmotionLabel, uiCopy } from "@/src/ui/copy";

type HistoryTimelineProps = {
  history: EmotionHistoryItem[];
  selectedId?: string;
  onSelect: (id: string) => void;
};

export const HistoryTimeline = ({
  history,
  selectedId,
  onSelect,
}: HistoryTimelineProps): ReactElement => {
  if (history.length === 0) {
    return (
      <section
        aria-label={uiCopy.history.regionLabel}
        className="history-chips"
        data-testid="history-timeline"
      >
        <p className="history-empty">{uiCopy.history.emptyState}</p>
      </section>
    );
  }

  return (
    <section
      aria-label={uiCopy.history.regionLabel}
      className="history-chips"
      data-testid="history-timeline"
    >
      <div className="history-chip-scroll" data-testid="history-scroll">
        {history.map((item, index) => (
          <motion.button
            aria-label={`${uiCopy.history.revisitPrefix} ${formatEmotionLabel(item.vector.primary)}`}
            className={`history-chip ${selectedId === item.id ? "active" : ""}`}
            key={item.id}
            onClick={() => onSelect(item.id)}
            title={item.text}
            type="button"
            whileHover={{ y: -1 }}
          >
            <span aria-hidden>{emotionEmoji[item.vector.primary]}</span>
            <span className="history-chip-label">{formatEmotionLabel(item.vector.primary)}</span>
            <small>#{history.length - index}</small>
          </motion.button>
        ))}
      </div>
    </section>
  );
};

"use client";

import { motion } from "motion/react";
import type { ReactElement } from "react";
import { emotionEmoji } from "@/src/features/emotion/domain/presets";
import type { EmotionHistoryItem } from "@/src/features/emotion/domain/types";
import {
  type EmotionId,
  type EmotionSource,
  type EmotionVector,
  emotionIds,
  type QualityTier,
} from "@/src/features/emotion/domain/types";
import { formatEmotionLabel, qualityLabelMap, uiCopy } from "@/src/ui/copy";
import { EmotionHUD } from "@/src/ui/EmotionHUD";
import { HistoryTimeline } from "@/src/ui/HistoryTimeline";
import { InputBar } from "@/src/ui/InputBar";

type CleanDockProps = {
  inputText: string;
  accentColor: string;
  isAnalyzing: boolean;
  activeVector: EmotionVector;
  history: EmotionHistoryItem[];
  selectedHistoryId?: string;
  source: EmotionSource;
  latencyMs: number;
  qualityTier: QualityTier;
  reducedMotion: boolean;
  advancedPanel: "closed" | "open";
  dockState: "collapsed" | "expanded";
  isIdleFaded: boolean;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onPreview: (value: string) => void;
  onSelectHistory: (id: string) => void;
  onSetQualityTier: (tier: QualityTier) => void;
  onSetReducedMotion: (value: boolean) => void;
  onToggleAdvancedPanel: () => void;
  onFocusDock: () => void;
  onPresetSelect: (emotion: EmotionId) => void;
};

const qualityOptions: QualityTier[] = ["ultra", "high", "balanced", "low"];

export const CleanDock = ({
  inputText,
  accentColor,
  isAnalyzing,
  activeVector,
  history,
  selectedHistoryId,
  source,
  latencyMs,
  qualityTier,
  reducedMotion,
  advancedPanel,
  dockState,
  isIdleFaded,
  onInputChange,
  onSubmit,
  onClear,
  onPreview,
  onSelectHistory,
  onSetQualityTier,
  onSetReducedMotion,
  onToggleAdvancedPanel,
  onFocusDock,
  onPresetSelect,
}: CleanDockProps): ReactElement => {
  const advancedOpen = advancedPanel === "open";

  return (
    <motion.section
      animate={{ opacity: isIdleFaded ? 0.34 : 1, y: 0 }}
      className={`clean-dock dock-${dockState}`}
      data-state={dockState}
      data-testid="clean-dock"
      initial={{ opacity: 0, y: 14 }}
      transition={{ duration: 0.22, ease: [0.18, 0.8, 0.2, 1] }}
    >
      <InputBar
        accentColor={accentColor}
        isAdvancedOpen={advancedOpen}
        isAnalyzing={isAnalyzing}
        onChange={onInputChange}
        onClear={onClear}
        onFocusDock={onFocusDock}
        onPreview={onPreview}
        onSubmit={onSubmit}
        onToggleAdvanced={onToggleAdvancedPanel}
        value={inputText}
      />

      <div className="dock-info-row deck-feedback-row">
        <EmotionHUD
          accentColor={accentColor}
          latencyMs={latencyMs}
          source={source}
          vector={activeVector}
        />
        <HistoryTimeline
          history={history}
          onSelect={onSelectHistory}
          selectedId={selectedHistoryId}
        />
      </div>

      {advancedOpen ? (
        <motion.section
          animate={{ opacity: 1, y: 0 }}
          aria-label={uiCopy.advanced.panelAriaLabel}
          className="dock-advanced-panel deck-advanced-drawer"
          data-testid="advanced-drawer"
          initial={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.2 }}
        >
          <div className="advanced-grid">
            <label className="advanced-field">
              <span>{uiCopy.advanced.qualityLabel}</span>
              <select
                className="quality-select"
                onChange={(event) => onSetQualityTier(event.target.value as QualityTier)}
                value={qualityTier}
              >
                {qualityOptions.map((tier) => (
                  <option key={tier} value={tier}>
                    {qualityLabelMap[tier]}
                  </option>
                ))}
              </select>
            </label>

            <label className="advanced-field checkbox">
              <span>{uiCopy.advanced.reducedMotionLabel}</span>
              <input
                checked={reducedMotion}
                onChange={(event) => onSetReducedMotion(event.target.checked)}
                type="checkbox"
              />
            </label>
          </div>

          <fieldset className="advanced-presets">
            <legend className="sr-only">{uiCopy.advanced.presetsLegend}</legend>
            {emotionIds.map((emotion) => (
              <button
                className={`preset-chip ${activeVector.primary === emotion ? "active" : ""}`}
                key={emotion}
                onClick={() => onPresetSelect(emotion)}
                type="button"
              >
                <span aria-hidden>{emotionEmoji[emotion]}</span>
                <span>{formatEmotionLabel(emotion)}</span>
              </button>
            ))}
          </fieldset>
        </motion.section>
      ) : null}
    </motion.section>
  );
};

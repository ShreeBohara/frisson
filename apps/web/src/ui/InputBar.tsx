"use client";

import { motion } from "motion/react";
import { type ReactElement, useEffect, useMemo, useRef } from "react";
import { uiCopy } from "@/src/ui/copy";

type InputBarProps = {
  value: string;
  accentColor: string;
  isAnalyzing: boolean;
  isAdvancedOpen: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onPreview: (value: string) => void;
  onToggleAdvanced: () => void;
  onFocusDock: () => void;
};

const MAX_LINES = 3;

const resizeTextarea = (node: HTMLTextAreaElement | null): void => {
  if (!node) {
    return;
  }

  node.style.height = "auto";
  const maxHeight = Number.parseFloat(getComputedStyle(node).lineHeight) * MAX_LINES + 4;
  node.style.height = `${Math.min(node.scrollHeight, maxHeight)}px`;
};

export const InputBar = ({
  value,
  accentColor,
  isAnalyzing,
  isAdvancedOpen,
  onChange,
  onSubmit,
  onClear,
  onPreview,
  onToggleAdvanced,
  onFocusDock,
}: InputBarProps): ReactElement => {
  const previewTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (previewTimeoutRef.current) {
      clearTimeout(previewTimeoutRef.current);
    }

    previewTimeoutRef.current = setTimeout(() => {
      onPreview(value);
    }, 320);

    return () => {
      if (previewTimeoutRef.current) {
        clearTimeout(previewTimeoutRef.current);
      }
    };
  }, [value, onPreview]);

  const glowStyle = useMemo(
    () => ({
      boxShadow: `0 0 0 1px color-mix(in srgb, ${accentColor} 28%, transparent), inset 0 1px 0 color-mix(in srgb, #ffffff 10%, transparent), var(--dock-shadow)`,
      borderColor: `color-mix(in srgb, ${accentColor} 24%, var(--dock-border))`,
    }),
    [accentColor],
  );

  useEffect(() => {
    resizeTextarea(textareaRef.current);
  });

  return (
    <motion.section
      animate={{ opacity: 1, y: 0 }}
      className="dock-primary deck-command-row"
      data-testid="input-bar"
      initial={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.22, ease: [0.16, 0.84, 0.22, 1] }}
    >
      <div className="dock-input-wrap" style={glowStyle}>
        <label className="sr-only" htmlFor="emotion-input">
          {uiCopy.input.srLabel}
        </label>
        <textarea
          aria-label={uiCopy.input.ariaLabel}
          className="emotion-input"
          data-testid="emotion-input"
          id="emotion-input"
          onChange={(event) => {
            onChange(event.target.value);
            resizeTextarea(textareaRef.current);
          }}
          onFocus={onFocusDock}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              onSubmit();
            }

            if (event.key === "Escape") {
              event.preventDefault();
              onClear();
            }
          }}
          placeholder={uiCopy.input.placeholder}
          ref={textareaRef}
          rows={1}
          value={value}
        />

        <div className="dock-primary-actions">
          <div className="dock-aux-actions">
            <button
              aria-expanded={isAdvancedOpen}
              className="dock-control-button"
              data-testid="advanced-toggle"
              onClick={onToggleAdvanced}
              type="button"
            >
              {isAdvancedOpen ? uiCopy.input.advancedOpenLabel : uiCopy.input.advancedClosedLabel}
            </button>
            <button
              className="text-button"
              data-testid="reset-button"
              onClick={onClear}
              type="button"
            >
              {uiCopy.input.clearButton}
            </button>
          </div>
          <button
            aria-busy={isAnalyzing}
            className="analyze-button"
            data-testid="map-button"
            disabled={isAnalyzing || !value.trim()}
            onClick={onSubmit}
            style={{ background: accentColor }}
            type="button"
          >
            {isAnalyzing ? uiCopy.input.submitButtonBusy : uiCopy.input.submitButtonIdle}
          </button>
        </div>
      </div>
    </motion.section>
  );
};

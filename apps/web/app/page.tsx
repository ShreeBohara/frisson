"use client";

import dynamic from "next/dynamic";
import { type ReactElement, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { analyzeEmotion, previewEmotion } from "@/src/features/emotion/api/analyzeEmotion";
import { createEmotionVector } from "@/src/features/emotion/domain/blend";
import type { EmotionId } from "@/src/features/emotion/domain/types";
import { useEmotionStore } from "@/src/features/emotion/store/useEmotionStore";
import { resolveWorldParams } from "@/src/scene/director/EmotionDirector";
import { AtmosphericLayers } from "@/src/ui/AtmosphericLayers";
import { CleanDock } from "@/src/ui/CleanDock";
import { CursorAura } from "@/src/ui/CursorAura";
import { uiCopy } from "@/src/ui/copy";

const WorldCanvas = dynamic(async () => (await import("@/src/scene/WorldCanvas")).WorldCanvas, {
  ssr: false,
  loading: () => <div className="canvas-fallback">{uiCopy.canvasFallback}</div>,
});

const isTypingTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;
};

const MainPage = (): ReactElement => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const previewRequestIdRef = useRef(0);
  const lastInteractionRef = useRef(Date.now());

  const {
    inputText,
    previewVector,
    activeVector,
    history,
    lastSource,
    lastLatencyMs,
    qualityTier,
    reducedMotion,
    isIdle,
    dockState,
    advancedPanel,
    isIdleFaded,
    selectedHistoryId,
    setInputText,
    setPreviewVector,
    setActiveVector,
    applyAnalysis,
    revisitHistory,
    clearSession,
    setQualityTier,
    setReducedMotion,
    setIdle,
    setDockState,
    setAdvancedPanel,
    toggleAdvancedPanel,
    setIdleFaded,
  } = useEmotionStore();

  const liveVector = inputText.trim() ? previewVector : activeVector;
  const world = useMemo(
    () => resolveWorldParams(liveVector, qualityTier, reducedMotion, isIdle),
    [isIdle, liveVector, qualityTier, reducedMotion],
  );

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);

    const onMediaChange = (): void => {
      setReducedMotion(mediaQuery.matches);
    };

    mediaQuery.addEventListener("change", onMediaChange);
    return () => {
      mediaQuery.removeEventListener("change", onMediaChange);
    };
  }, [setReducedMotion]);

  useEffect(() => {
    const markInteraction = (): void => {
      lastInteractionRef.current = Date.now();
      if (isIdle) {
        setIdle(false);
      }
      if (isIdleFaded) {
        setIdleFaded(false);
      }
    };

    window.addEventListener("pointermove", markInteraction);
    window.addEventListener("keydown", markInteraction);

    const timer = setInterval(() => {
      const idle = Date.now() - lastInteractionRef.current > 30_000;
      setIdle(idle);
      setIdleFaded(idle);
    }, 1000);

    return () => {
      window.removeEventListener("pointermove", markInteraction);
      window.removeEventListener("keydown", markInteraction);
      clearInterval(timer);
    };
  }, [isIdle, isIdleFaded, setIdle, setIdleFaded]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (
        event.key === "." &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isTypingTarget(event.target)
      ) {
        event.preventDefault();
        toggleAdvancedPanel();
        setDockState("expanded");
        return;
      }

      if (isTypingTarget(event.target)) {
        return;
      }

      if (history.length === 0) {
        return;
      }

      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
        return;
      }

      const index = history.findIndex((item) => item.id === selectedHistoryId);
      const currentIndex = index === -1 ? 0 : index;
      const delta = event.key === "ArrowLeft" ? 1 : -1;
      const nextIndex = Math.max(0, Math.min(history.length - 1, currentIndex + delta));
      revisitHistory(history[nextIndex].id);
      setDockState("expanded");
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [history, revisitHistory, selectedHistoryId, setDockState, toggleAdvancedPanel]);

  useEffect(() => {
    const shouldExpand = advancedPanel === "open" || inputText.trim().length > 0;
    setDockState(shouldExpand ? "expanded" : "collapsed");
  }, [advancedPanel, inputText, setDockState]);

  const onSubmit = useCallback(async (): Promise<void> => {
    const text = inputText.trim();
    if (!text) {
      return;
    }

    setIsAnalyzing(true);
    setDockState("expanded");
    lastInteractionRef.current = Date.now();

    try {
      const response = await analyzeEmotion({ text, mode: "auto" });
      applyAnalysis(text, response);
    } finally {
      setIsAnalyzing(false);
    }
  }, [applyAnalysis, inputText, setDockState]);

  const onPreview = useCallback(
    async (text: string): Promise<void> => {
      const requestId = ++previewRequestIdRef.current;
      const vector = await previewEmotion(text);
      if (requestId === previewRequestIdRef.current) {
        setPreviewVector(vector);
      }
    },
    [setPreviewVector],
  );

  const onClear = useCallback(() => {
    previewRequestIdRef.current += 1;
    clearSession();
    setAdvancedPanel("closed");
  }, [clearSession, setAdvancedPanel]);

  const quickSetEmotion = useCallback(
    (emotion: EmotionId) => {
      const vector = createEmotionVector(
        {
          [emotion]: 1,
        },
        0.82,
      );
      setActiveVector(vector, "heuristic");
      setDockState("expanded");
      lastInteractionRef.current = Date.now();
    },
    [setActiveVector, setDockState],
  );

  return (
    <main
      className="frisson-root"
      style={{
        background: `radial-gradient(circle at 20% 18%, color-mix(in srgb, ${world.palette.accent} 22%, transparent), transparent 42%), linear-gradient(165deg, ${world.palette.bgA} 0%, ${world.palette.bgB} 100%)`,
      }}
    >
      <WorldCanvas
        isIdle={isIdle}
        onAutoQuality={setQualityTier}
        qualityTier={qualityTier}
        reducedMotion={reducedMotion}
        vector={liveVector}
      />
      <AtmosphericLayers
        accent={world.palette.accent}
        bgA={world.palette.bgA}
        bgB={world.palette.bgB}
        reducedMotion={reducedMotion}
      />
      <CursorAura accent={world.palette.accent} reducedMotion={reducedMotion} />

      <div className="chrome-layer">
        <p
          className={`top-micro-label ${isIdleFaded ? "idle-faded" : ""}`}
          data-testid="brand-badge"
        >
          {uiCopy.brandLine}
        </p>

        <CleanDock
          accentColor={world.palette.accent}
          activeVector={activeVector}
          advancedPanel={advancedPanel}
          dockState={dockState}
          history={history}
          inputText={inputText}
          isAnalyzing={isAnalyzing}
          isIdleFaded={isIdleFaded}
          latencyMs={lastLatencyMs}
          onClear={onClear}
          onFocusDock={() => setDockState("expanded")}
          onInputChange={setInputText}
          onPresetSelect={quickSetEmotion}
          onPreview={onPreview}
          onSelectHistory={revisitHistory}
          onSetQualityTier={setQualityTier}
          onSetReducedMotion={setReducedMotion}
          onSubmit={() => {
            void onSubmit();
          }}
          onToggleAdvancedPanel={toggleAdvancedPanel}
          qualityTier={qualityTier}
          reducedMotion={reducedMotion}
          selectedHistoryId={selectedHistoryId}
          source={lastSource}
        />
      </div>
    </main>
  );
};

export default MainPage;

"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { createEmotionVector } from "@/src/features/emotion/domain/blend";
import type {
  AnalyzeEmotionResponse,
  EmotionHistoryItem,
  EmotionSource,
  EmotionVector,
  QualityTier,
} from "@/src/features/emotion/domain/types";

const MAX_HISTORY_ITEMS = 48;

const neutralVector = (): EmotionVector =>
  createEmotionVector(
    {
      neutral: 1,
    },
    0.75,
  );

type EmotionState = {
  inputText: string;
  previewVector: EmotionVector;
  activeVector: EmotionVector;
  history: EmotionHistoryItem[];
  lastSource: EmotionSource;
  lastLatencyMs: number;
  qualityTier: QualityTier;
  reducedMotion: boolean;
  isIdle: boolean;
  dockState: "collapsed" | "expanded";
  advancedPanel: "closed" | "open";
  isIdleFaded: boolean;
  selectedHistoryId?: string;
  setInputText: (value: string) => void;
  setPreviewVector: (vector: EmotionVector) => void;
  setActiveVector: (vector: EmotionVector, source?: EmotionSource) => void;
  applyAnalysis: (text: string, analysis: AnalyzeEmotionResponse) => void;
  revisitHistory: (id: string) => void;
  clearSession: () => void;
  setQualityTier: (tier: QualityTier) => void;
  setReducedMotion: (value: boolean) => void;
  setIdle: (value: boolean) => void;
  setDockState: (value: "collapsed" | "expanded") => void;
  setAdvancedPanel: (value: "closed" | "open") => void;
  toggleAdvancedPanel: () => void;
  setIdleFaded: (value: boolean) => void;
};

export const useEmotionStore = create<EmotionState>()(
  persist(
    (set, get) => ({
      inputText: "",
      previewVector: neutralVector(),
      activeVector: neutralVector(),
      history: [],
      lastSource: "heuristic",
      lastLatencyMs: 0,
      qualityTier: "high",
      reducedMotion: false,
      isIdle: false,
      dockState: "collapsed",
      advancedPanel: "closed",
      isIdleFaded: false,
      selectedHistoryId: undefined,
      setInputText: (value) => set({ inputText: value }),
      setPreviewVector: (vector) => set({ previewVector: vector }),
      setActiveVector: (vector, source = "heuristic") =>
        set({
          activeVector: vector,
          previewVector: vector,
          lastSource: source,
          selectedHistoryId: undefined,
        }),
      applyAnalysis: (text, analysis) =>
        set((state) => {
          const newItem: EmotionHistoryItem = {
            ...analysis,
            id: analysis.requestId,
            text,
            createdAt: Date.now(),
          };

          return {
            activeVector: analysis.vector,
            previewVector: analysis.vector,
            history: [newItem, ...state.history].slice(0, MAX_HISTORY_ITEMS),
            lastSource: analysis.source,
            lastLatencyMs: analysis.latencyMs,
            selectedHistoryId: newItem.id,
          };
        }),
      revisitHistory: (id) => {
        const match = get().history.find((item) => item.id === id);
        if (!match) {
          return;
        }
        set({ activeVector: match.vector, previewVector: match.vector, selectedHistoryId: id });
      },
      clearSession: () =>
        set({
          inputText: "",
          previewVector: neutralVector(),
          activeVector: neutralVector(),
          selectedHistoryId: undefined,
          dockState: "collapsed",
        }),
      setQualityTier: (tier) => set({ qualityTier: tier }),
      setReducedMotion: (value) => set({ reducedMotion: value }),
      setIdle: (value) => set({ isIdle: value }),
      setDockState: (value) => set({ dockState: value }),
      setAdvancedPanel: (value) => set({ advancedPanel: value }),
      toggleAdvancedPanel: () =>
        set((state) => ({
          advancedPanel: state.advancedPanel === "open" ? "closed" : "open",
        })),
      setIdleFaded: (value) => set({ isIdleFaded: value }),
    }),
    {
      name: "frisson-v1-session",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        history: state.history,
        activeVector: state.activeVector,
        previewVector: state.previewVector,
        qualityTier: state.qualityTier,
      }),
    },
  ),
);

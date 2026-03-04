"use client";

import { heuristicEmotionVector } from "@/src/features/emotion/domain/heuristics";
import type {
  AnalyzeEmotionRequest,
  AnalyzeEmotionResponse,
  EmotionVector,
  LocalWorkerRequest,
  LocalWorkerResponse,
} from "@/src/features/emotion/domain/types";

type AnalyzeOptions = {
  timeoutMs?: number;
  mode?: AnalyzeEmotionRequest["mode"];
};

const DEFAULT_TIMEOUT_MS = 2400;
let worker: Worker | null = null;
let workerRequestCounter = 0;
const pendingWorkerRequests = new Map<
  number,
  {
    resolve: (value: EmotionVector) => void;
    reject: (reason?: unknown) => void;
    timeoutId: ReturnType<typeof setTimeout>;
  }
>();

const getWorker = (): Worker => {
  if (worker) {
    return worker;
  }

  worker = new Worker(new URL("../workers/localEmotion.worker.ts", import.meta.url), {
    type: "module",
  });

  worker.addEventListener("message", (event: MessageEvent<LocalWorkerResponse>) => {
    const message = event.data;
    const request = pendingWorkerRequests.get(message.requestId);
    if (!request) {
      return;
    }

    clearTimeout(request.timeoutId);
    pendingWorkerRequests.delete(message.requestId);

    if (!message.ok || !message.vector) {
      request.reject(new Error(message.error ?? "Local inference failed."));
      return;
    }

    request.resolve(message.vector);
  });

  worker.addEventListener("error", () => {
    for (const [key, request] of pendingWorkerRequests.entries()) {
      clearTimeout(request.timeoutId);
      request.reject(new Error("Local worker crashed."));
      pendingWorkerRequests.delete(key);
    }
  });

  return worker;
};

const analyzeWithWorker = async (text: string, timeoutMs = 5000): Promise<EmotionVector> => {
  if (typeof Worker === "undefined") {
    throw new Error("Worker unavailable.");
  }

  const localWorker = getWorker();
  const requestId = workerRequestCounter++;
  const payload: LocalWorkerRequest = { type: "analyze", requestId, text };

  return await new Promise<EmotionVector>((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      pendingWorkerRequests.delete(requestId);
      reject(new Error("Local worker timeout."));
    }, timeoutMs);

    pendingWorkerRequests.set(requestId, { resolve, reject, timeoutId });
    localWorker.postMessage(payload);
  });
};

const fetchCloudEmotion = async (
  text: string,
  mode: AnalyzeEmotionRequest["mode"],
  timeoutMs: number,
): Promise<AnalyzeEmotionResponse> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch("/api/emotion/analyze", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({ text, mode }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Cloud inference failed with status ${response.status}.`);
    }

    return (await response.json()) as AnalyzeEmotionResponse;
  } finally {
    clearTimeout(timeoutId);
  }
};

export const analyzeEmotion = async (
  request: AnalyzeEmotionRequest,
  options: AnalyzeOptions = {},
): Promise<AnalyzeEmotionResponse> => {
  const trimmed = request.text.trim();
  if (!trimmed) {
    throw new Error("Cannot analyze empty input.");
  }

  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const mode = options.mode ?? request.mode ?? "auto";

  const startedAt = performance.now();
  if (mode !== "local") {
    try {
      return await fetchCloudEmotion(trimmed, mode, timeoutMs);
    } catch {
      // Fall through to local pipeline.
    }
  }

  try {
    const vector = await analyzeWithWorker(trimmed);
    return {
      vector,
      source: "local",
      latencyMs: Math.round(performance.now() - startedAt),
      requestId: crypto.randomUUID(),
    };
  } catch {
    return {
      vector: heuristicEmotionVector(trimmed),
      source: "heuristic",
      latencyMs: Math.round(performance.now() - startedAt),
      requestId: crypto.randomUUID(),
    };
  }
};

export const previewEmotion = async (text: string): Promise<EmotionVector> => {
  const trimmed = text.trim();
  if (!trimmed) {
    return heuristicEmotionVector("neutral");
  }

  try {
    return await analyzeWithWorker(trimmed, 1600);
  } catch {
    return heuristicEmotionVector(trimmed);
  }
};

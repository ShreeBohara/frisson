import { type NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";
import { createEmotionVector } from "@/src/features/emotion/domain/blend";
import { heuristicEmotionVector } from "@/src/features/emotion/domain/heuristics";
import { type EmotionVector, emotionIds } from "@/src/features/emotion/domain/types";
import { env } from "@/src/lib/env";

export const dynamic = "force-dynamic";

const requestSchema = z.object({
  text: z.string().trim().min(1),
  mode: z.enum(["auto", "cloud", "local"]).optional(),
  locale: z.string().trim().min(2).max(16).optional(),
});

const aiPayloadSchema = z.object({
  primary: z.enum(emotionIds),
  secondary: z.enum(emotionIds).optional(),
  confidence: z.number().min(0).max(1),
  weights: z.record(z.enum(emotionIds), z.number().min(0)).optional(),
});

const openAiResponseFormat = {
  name: "emotion_vector",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      primary: {
        type: "string",
        enum: emotionIds,
      },
      secondary: {
        type: "string",
        enum: emotionIds,
      },
      confidence: {
        type: "number",
        minimum: 0,
        maximum: 1,
      },
      weights: {
        type: "object",
        additionalProperties: false,
        properties: {
          joy: { type: "number", minimum: 0 },
          sadness: { type: "number", minimum: 0 },
          anger: { type: "number", minimum: 0 },
          fear: { type: "number", minimum: 0 },
          surprise: { type: "number", minimum: 0 },
          neutral: { type: "number", minimum: 0 },
        },
      },
    },
    required: ["primary", "confidence"],
  },
} as const;

export type CloudAnalyzer = (
  text: string,
  locale: string | undefined,
  signal: AbortSignal,
) => Promise<EmotionVector>;

type AnalyzeDeps = {
  analyzeCloud?: CloudAnalyzer;
  now?: () => number;
  createId?: () => string;
};

const extractOutputText = (response: unknown): string | null => {
  if (
    typeof response === "object" &&
    response !== null &&
    "output_text" in response &&
    typeof response.output_text === "string" &&
    response.output_text.trim().length > 0
  ) {
    return response.output_text;
  }

  if (
    typeof response === "object" &&
    response !== null &&
    "output" in response &&
    Array.isArray(response.output)
  ) {
    for (const item of response.output) {
      if (
        typeof item === "object" &&
        item !== null &&
        "content" in item &&
        Array.isArray(item.content)
      ) {
        for (const content of item.content) {
          if (
            typeof content === "object" &&
            content !== null &&
            "type" in content &&
            content.type === "output_text" &&
            "text" in content &&
            typeof content.text === "string"
          ) {
            return content.text;
          }
        }
      }
    }
  }

  return null;
};

const coerceAiPayload = (payload: z.infer<typeof aiPayloadSchema>): EmotionVector => {
  const baseWeights = payload.weights ?? {
    joy: payload.primary === "joy" ? 1 : 0,
    sadness: payload.primary === "sadness" ? 1 : 0,
    anger: payload.primary === "anger" ? 1 : 0,
    fear: payload.primary === "fear" ? 1 : 0,
    surprise: payload.primary === "surprise" ? 1 : 0,
    neutral: payload.primary === "neutral" ? 1 : 0,
  };

  const vector = createEmotionVector(baseWeights, payload.confidence);
  return {
    ...vector,
    primary: payload.primary,
    secondary: payload.secondary,
  };
};

export const analyzeCloudWithOpenAI: CloudAnalyzer = async (
  text,
  locale,
  signal,
): Promise<EmotionVector> => {
  if (!env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is missing.");
  }

  const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  const response = await client.responses.create(
    {
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content:
            "Return only JSON for six emotions: joy,sadness,anger,fear,surprise,neutral. Keep weights normalized.",
        },
        {
          role: "user",
          content: locale
            ? `Locale: ${locale}. Analyze this text: ${text}`
            : `Analyze this text: ${text}`,
        },
      ],
      text: {
        format: {
          type: "json_schema",
          ...openAiResponseFormat,
        },
      },
      temperature: 0.2,
      max_output_tokens: 200,
    } as never,
    {
      signal,
    },
  );

  const outputText = extractOutputText(response);
  if (!outputText) {
    throw new Error("OpenAI response did not contain output text.");
  }

  const parsedJson: unknown = JSON.parse(outputText);
  const parsed = aiPayloadSchema.parse(parsedJson);
  return coerceAiPayload(parsed);
};

export const analyzeEmotionPayload = async (
  payload: unknown,
  deps: AnalyzeDeps = {},
): Promise<{
  status: number;
  body:
    | {
        error: string;
      }
    | {
        vector: EmotionVector;
        source: "openai" | "local" | "heuristic";
        latencyMs: number;
        requestId: string;
      };
}> => {
  const parsed = requestSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      status: 400,
      body: {
        error: "Invalid payload. `text` must be a non-empty string.",
      },
    };
  }

  const body = parsed.data;
  const startedAt = (deps.now ?? Date.now)();
  const requestId =
    deps.createId?.() ??
    (globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `req-${Date.now()}`);

  if (body.mode === "local") {
    return {
      status: 200,
      body: {
        vector: heuristicEmotionVector(body.text),
        source: "local",
        latencyMs: Math.max(1, (deps.now ?? Date.now)() - startedAt),
        requestId,
      },
    };
  }

  const cloudAnalyzer = deps.analyzeCloud ?? analyzeCloudWithOpenAI;
  try {
    const vector = await cloudAnalyzer(body.text, body.locale, AbortSignal.timeout(2500));

    return {
      status: 200,
      body: {
        vector,
        source: "openai",
        latencyMs: Math.max(1, (deps.now ?? Date.now)() - startedAt),
        requestId,
      },
    };
  } catch {
    return {
      status: 200,
      body: {
        vector: heuristicEmotionVector(body.text),
        source: "heuristic",
        latencyMs: Math.max(1, (deps.now ?? Date.now)() - startedAt),
        requestId,
      },
    };
  }
};

export const POST = async (request: NextRequest): Promise<NextResponse> => {
  const payload = await request.json().catch(() => ({ text: "" }));

  const result = await analyzeEmotionPayload(payload);
  return NextResponse.json(result.body, {
    status: result.status,
  });
};

import type { CallMood, PrismPriority } from "./types";
import { getLanguage } from "./languages";
import type { DictateVocabularyEntry } from "./dictate";

const SARVAM_BASE = "https://api.sarvam.ai";

export function hasServerApiKey(): boolean {
  return Boolean(process.env.SARVAM_API_KEY?.trim());
}

export function resolveApiKey(req: Request): string | null {
  const sessionKey = req.headers.get("x-sarvam-session-key")?.trim();
  if (sessionKey && sessionKey.length >= 10) {
    return sessionKey;
  }
  const envKey = process.env.SARVAM_API_KEY?.trim();
  return envKey || null;
}

export function sanitizeErrorMessage(err: unknown, apiKey?: string | null): string {
  let msg = err instanceof Error ? err.message : String(err ?? "Unexpected error");
  if (apiKey && apiKey.length >= 6) {
    msg = msg.split(apiKey).join("[REDACTED]");
  }
  return msg.slice(0, 260);
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 28000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal, cache: "no-store" });
  } finally {
    clearTimeout(timer);
  }
}

export interface TranscribeResult {
  transcript: string;
  languageCode: string;
  modelUsed: string;
}

export async function saarasTranscribe(params: {
  apiKey: string;
  file: Blob;
  fileName: string;
  languageCode?: string;
  mode?: "transcribe" | "translate" | "verbatim" | "translit" | "codemix";
}): Promise<TranscribeResult> {
  const { apiKey, file, fileName, languageCode, mode = "codemix" } = params;
  const models = ["saaras:v4", "saaras:v3"];
  let lastError = "";

  for (const model of models) {
    const fd = new FormData();
    fd.append("file", file, fileName || "voice-note.webm");
    fd.append("model", model);
    fd.append("mode", mode);
    if (languageCode && languageCode !== "auto") {
      fd.append("language_code", languageCode);
    }

    const res = await fetchWithTimeout(`${SARVAM_BASE}/speech-to-text`, {
      method: "POST",
      headers: { "api-subscription-key": apiKey },
      body: fd,
    });

    if (res.ok) {
      const json = (await res.json()) as {
        transcript?: string;
        language_code?: string;
      };
      return {
        transcript: (json.transcript ?? "").trim(),
        languageCode: json.language_code ?? languageCode ?? "unknown",
        modelUsed: model,
      };
    }

    const bodyText = await res.text();
    lastError = `HTTP ${res.status}: ${bodyText}`;
    if (res.status !== 400 && res.status !== 404 && res.status !== 422) {
      break;
    }
  }

  throw new Error(`Sarvam STT failed — ${sanitizeErrorMessage(lastError, apiKey)}`);
}

export interface DictateCorrection {
  heard: string;
  source: string;
  wrote: string;
}

export interface DictateResult {
  transcript: string;
  text: string;
  languageCode: string;
  modelUsed: string;
  corrections: DictateCorrection[];
  degraded: string | null;
  durationSec: number | null;
}

export async function sarvamDictate(params: {
  apiKey: string;
  file: Blob;
  fileName: string;
  languageCode?: string;
  mode?: "transcribe" | "translate" | "verbatim" | "translit" | "codemix";
  vocabulary?: DictateVocabularyEntry[];
  styleRules?: string;
}): Promise<DictateResult> {
  const {
    apiKey,
    file,
    fileName,
    languageCode,
    mode = "codemix",
    vocabulary,
    styleRules,
  } = params;

  const fd = new FormData();
  fd.append("file", file, fileName || "voice-note.webm");
  fd.append("mode", mode);
  if (languageCode && languageCode !== "auto") {
    fd.append("language_code", languageCode);
  }
  if (vocabulary && vocabulary.length > 0) {
    fd.append("vocabulary", JSON.stringify(vocabulary));
  }
  if (styleRules && styleRules.trim()) {
    fd.append("style", JSON.stringify({ rules: styleRules.trim().slice(0, 600) }));
  }

  // Exact path without trailing slash per docs to avoid 307 redirect
  const res = await fetchWithTimeout(`${SARVAM_BASE}/v2/dictate`, {
    method: "POST",
    headers: { "api-subscription-key": apiKey },
    body: fd,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(
      `Sarvam Dictate failed — HTTP ${res.status}: ${sanitizeErrorMessage(errText, apiKey)}`
    );
  }

  const json = (await res.json()) as {
    transcript?: string;
    text?: string;
    language_code?: string | null;
    model?: string;
    corrections?: Array<{ heard?: string; source?: string; wrote?: string }>;
    degraded?: string | null;
    usage?: { audio_duration_s?: number };
  };

  return {
    transcript: (json.transcript ?? "").trim(),
    text: (json.text ?? json.transcript ?? "").trim(),
    languageCode: json.language_code ?? languageCode ?? "unknown",
    modelUsed: json.model ?? "dictate-v1",
    corrections: Array.isArray(json.corrections)
      ? json.corrections
          .filter((c) => c && (c.heard || c.wrote))
          .map((c) => ({
            heard: String(c.heard ?? ""),
            source: String(c.source ?? "vocabulary"),
            wrote: String(c.wrote ?? ""),
          }))
      : [],
    degraded: json.degraded ?? null,
    durationSec:
      typeof json.usage?.audio_duration_s === "number"
        ? json.usage.audio_duration_s
        : null,
  };
}

export interface ExtractedMemoryPayload {
  englishTranslation: string;
  summary: string;
  healthMentions: string[];
  promises: string[];
  dates: string[];
  nextCallTopics: string[];
  mood: CallMood;
  modelUsed: string;
}

const VALID_MOODS: CallMood[] = [
  "warm",
  "missing_you",
  "health_care",
  "celebrating",
  "urgent",
  "everyday",
];

function stripCodeFences(text: string): string {
  return text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

export const EXTRACT_MODELS = [
  {
    id: "sarvam-105b-conversations",
    label: "Sarvam 105B Conversations",
    provider: "Sarvam 105B",
    badge: "Default · ~282 ms",
  },
  {
    id: "gemma4",
    label: "Gemma 4 (Token Factory)",
    provider: "Token Factory",
    badge: "Open-weight · ~475 ms",
  },
  {
    id: "qwen38-27b",
    label: "Qwen 3.8 27B (Token Factory)",
    provider: "Token Factory",
    badge: "Open-weight · ~492 ms",
  },
  {
    id: "glm5.3-flash",
    label: "GLM 5.3 Flash (Token Factory)",
    provider: "Token Factory",
    badge: "Open-weight · ~636 ms",
  },
] as const;

export type ExtractModelId = (typeof EXTRACT_MODELS)[number]["id"];

export function resolveExtractModel(requested?: string): ExtractModelId {
  const match = EXTRACT_MODELS.find((m) => m.id === requested);
  return match ? match.id : "sarvam-105b-conversations";
}

export async function sarvamChatExtract(params: {
  apiKey: string;
  transcript: string;
  memberName: string;
  relation: string;
  language: string;
  model?: string;
}): Promise<ExtractedMemoryPayload> {
  const { apiKey, transcript, memberName, relation, language } = params;
  const chosenModel = resolveExtractModel(params.model);
  const langLabel = getLanguage(language).label;

  const systemPrompt = `You are GharCall, a caring Indian family memory assistant.
Analyze a family call transcript/voice note (which may be in ${langLabel}, Indic script, Romanized transliteration, or code-mixed English).
Return ONLY valid JSON (no markdown, no prose) with this exact schema:
{
  "englishTranslation": "Natural, warm English translation preserving emotion and idioms",
  "summary": "1-2 concise sentences summarizing what matters most",
  "healthMentions": ["array of health/medicine/doctor mentions, empty if none"],
  "promises": ["array of commitments/tasks the caller promised to do"],
  "dates": ["array of upcoming dates/events/festivals/appointments mentioned"],
  "nextCallTopics": ["2-3 thoughtful, warm things to ask next time you call"],
  "mood": "one of: warm | missing_you | health_care | celebrating | urgent | everyday"
}`;

  const res = await fetchWithTimeout(`${SARVAM_BASE}/v2/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-subscription-key": apiKey,
    },
    body: JSON.stringify({
      // Defaults to sarvam-105b-conversations (~282ms); also supports Token Factory open-weights
      model: chosenModel,
      temperature: 0.2,
      max_tokens: 550,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Family member: ${memberName} (${relation})\nTranscript:\n${transcript.slice(0, 3000)}`,
        },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Sarvam 105B failed — HTTP ${res.status}: ${sanitizeErrorMessage(errText, apiKey)}`);
  }

  const data = (await res.json()) as {
    model?: string;
    choices?: Array<{ message?: { content?: string } }>;
  };

  const content = data.choices?.[0]?.message?.content ?? "";
  const parsed = JSON.parse(stripCodeFences(content)) as Partial<ExtractedMemoryPayload>;

  const mood = VALID_MOODS.includes(parsed.mood as CallMood)
    ? (parsed.mood as CallMood)
    : "warm";

  return {
    englishTranslation: String(parsed.englishTranslation ?? transcript),
    summary: String(parsed.summary ?? "Saved family update."),
    healthMentions: Array.isArray(parsed.healthMentions)
      ? parsed.healthMentions.map(String).filter(Boolean).slice(0, 6)
      : [],
    promises: Array.isArray(parsed.promises)
      ? parsed.promises.map(String).filter(Boolean).slice(0, 6)
      : [],
    dates: Array.isArray(parsed.dates)
      ? parsed.dates.map(String).filter(Boolean).slice(0, 6)
      : [],
    nextCallTopics: Array.isArray(parsed.nextCallTopics)
      ? parsed.nextCallTopics.map(String).filter(Boolean).slice(0, 5)
      : ["Ask how their week has been going"],
    mood,
    modelUsed: data.model ?? chosenModel,
  };
}

export async function sarvamPrismPrioritize(params: {
  apiKey: string;
  memberId: string;
  state: Record<string, unknown>;
}): Promise<PrismPriority> {
  const { apiKey, memberId, state } = params;

  const res = await fetchWithTimeout(`${SARVAM_BASE}/v2/systemone`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-subscription-key": apiKey,
    },
    body: JSON.stringify({
      model: "sarvam-prism",
      state,
      questions: {
        call_today: {
          type: "noul",
          instructions:
            "Should the user call this family member today rather than waiting another day?",
        },
        urgency: {
          type: "score",
          instructions: "How urgent is it to call this family member?",
          criteria: ["relaxed", "soon", "this_week", "today", "urgent"],
        },
        reason: {
          type: "choice",
          instructions: "What is the primary reason to reach out right now?",
          criteria: {
            health: "A health, medicine, or doctor follow-up was mentioned",
            promise: "An open promise or task needs completion",
            overdue: "It has been longer than their usual call cadence",
            missing_you: "Warmth, loneliness, or wanting to hear your voice",
            checkin: "A light everyday check-in or celebration",
          },
        },
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Sarvam Prism failed — HTTP ${res.status}: ${sanitizeErrorMessage(errText, apiKey)}`);
  }

  const data = (await res.json()) as {
    model?: string;
    answers?: {
      call_today?: { noul?: number; probability?: number; score?: number };
      urgency?: {
        score?: number;
        index?: number;
        probabilities?: number[] | Record<string, number>;
        expected?: number;
      };
      reason?: {
        choice?: string;
        probabilities?: Record<string, number>;
      };
    };
  };

  const callProbRaw =
    data.answers?.call_today?.noul ??
    data.answers?.call_today?.probability ??
    data.answers?.call_today?.score ??
    0.5;
  const callTodayProb = Math.max(0, Math.min(1, Number(callProbRaw) || 0.5));

  const urgencyAns = data.answers?.urgency;
  let urgencyIndex = 2;
  if (typeof urgencyAns?.expected === "number") {
    urgencyIndex = Math.round(Math.max(0, Math.min(4, urgencyAns.expected)));
  } else if (typeof urgencyAns?.index === "number") {
    urgencyIndex = Math.round(Math.max(0, Math.min(4, urgencyAns.index)));
  } else if (typeof urgencyAns?.score === "number") {
    urgencyIndex =
      urgencyAns.score <= 1
        ? Math.round(urgencyAns.score * 4)
        : Math.round(Math.max(0, Math.min(4, urgencyAns.score)));
  } else if (Array.isArray(urgencyAns?.probabilities) && urgencyAns.probabilities.length) {
    const maxIdx = urgencyAns.probabilities.reduce(
      (best, v, idx, arr) => (v > arr[best] ? idx : best),
      0
    );
    urgencyIndex = Math.max(0, Math.min(4, maxIdx));
  }

  const URGENCY_LABELS: PrismPriority["urgencyLabel"][] = [
    "Relaxed",
    "Soon",
    "This Week",
    "Today",
    "Urgent",
  ];
  const REASON_LABELS: Record<string, string> = {
    health: "Health follow-up mentioned",
    promise: "Open promise to close",
    overdue: "Past your call rhythm",
    missing_you: "They miss hearing from you",
    checkin: "Time for a warm check-in",
  };

  const reasonProbs = data.answers?.reason?.probabilities ?? {};
  const topReasonKey =
    data.answers?.reason?.choice ??
    Object.entries(reasonProbs).sort((a, b) => b[1] - a[1])[0]?.[0] ??
    "checkin";

  return {
    memberId,
    callTodayProb,
    urgencyIndex,
    urgencyLabel: URGENCY_LABELS[urgencyIndex] ?? "This Week",
    reasonKey: topReasonKey,
    reasonLabel: REASON_LABELS[topReasonKey] ?? "Time for a warm check-in",
    reasonProbs,
    dataSource: "live",
    modelUsed: data.model ?? "sarvam-prism",
    updatedAt: new Date().toISOString(),
  };
}

export async function sarvamTranslate(params: {
  apiKey: string;
  input: string;
  sourceLanguageCode?: string;
  targetLanguageCode: string;
  model?: "mayura:v1" | "sarvam-translate:v1";
  mode?: "formal" | "modern-colloquial" | "classic-colloquial" | "code-mixed";
}): Promise<{ translatedText: string; modelUsed: string; sourceDetected?: string }> {
  const {
    apiKey,
    input,
    sourceLanguageCode = "auto",
    targetLanguageCode,
    mode = "modern-colloquial",
  } = params;

  const targetLang = getLanguage(targetLanguageCode);
  const chosenModel =
    params.model === "sarvam-translate:v1" || !targetLang.mayuraSupported
      ? "sarvam-translate:v1"
      : "mayura:v1";

  const payload: Record<string, unknown> = {
    input: input.slice(0, 1200),
    source_language_code:
      chosenModel === "sarvam-translate:v1" && sourceLanguageCode === "auto"
        ? "en-IN"
        : sourceLanguageCode,
    target_language_code: targetLanguageCode,
    model: chosenModel,
  };

  if (chosenModel === "mayura:v1") {
    payload.mode = mode;
    payload.enable_preprocessing = true;
  }

  const res = await fetchWithTimeout(`${SARVAM_BASE}/translate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-subscription-key": apiKey,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Sarvam Translate failed — HTTP ${res.status}: ${sanitizeErrorMessage(errText, apiKey)}`);
  }

  const data = (await res.json()) as {
    translated_text?: string;
    source_language_code?: string;
  };

  return {
    translatedText: (data.translated_text ?? "").trim(),
    modelUsed: chosenModel,
    sourceDetected: data.source_language_code,
  };
}

export async function bulbulSpeak(params: {
  apiKey: string;
  text: string;
  targetLanguageCode: string;
  speaker?: string;
  pace?: number;
}): Promise<{ audioBase64: string; modelUsed: string; speakerUsed: string }> {
  const { apiKey, text, targetLanguageCode, pace = 1.0 } = params;
  const lang = getLanguage(targetLanguageCode);
  const safeLang = lang.bulbulSupported ? lang.code : "en-IN";

  const attempts: Array<{ model: string; speaker: string }> = [
    { model: "bulbul:v4-flash", speaker: params.speaker || lang.v4Speaker },
    { model: "bulbul:v4-flash", speaker: lang.v4Speaker },
    { model: "bulbul:v3", speaker: lang.v3Speaker },
    { model: "bulbul:v3", speaker: "shubh" },
  ];

  let lastError = "";
  for (const attempt of attempts) {
    const res = await fetchWithTimeout(`${SARVAM_BASE}/text-to-speech`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey,
      },
      body: JSON.stringify({
        text: text.slice(0, 600),
        target_language_code: safeLang,
        model: attempt.model,
        speaker: attempt.speaker,
        pace,
        speech_sample_rate: 24000,
      }),
    });

    if (res.ok) {
      const data = (await res.json()) as { audios?: string[] };
      const audioBase64 = data.audios?.[0];
      if (!audioBase64) {
        throw new Error("Sarvam TTS returned empty audio array.");
      }
      return {
        audioBase64,
        modelUsed: attempt.model,
        speakerUsed: attempt.speaker,
      };
    }

    const errText = await res.text();
    lastError = `HTTP ${res.status}: ${errText}`;
    if (res.status === 401 || res.status === 403 || res.status === 429) {
      break;
    }
  }

  throw new Error(`Sarvam TTS failed — ${sanitizeErrorMessage(lastError, apiKey)}`);
}

export async function visionParseDocument(params: {
  apiKey: string;
  file: Blob;
  fileName: string;
  languageCode: string;
}): Promise<{ extractedText: string; modelUsed: string; jobId: string }> {
  const { apiKey, file, fileName, languageCode } = params;

  const fd = new FormData();
  fd.append("file", file, fileName || "note.png");
  fd.append("language", languageCode || "en-IN");
  fd.append("output_format", "json");

  const startRes = await fetchWithTimeout(`${SARVAM_BASE}/doc-ai/v1/job/parse`, {
    method: "POST",
    headers: { "api-subscription-key": apiKey },
    body: fd,
  });

  if (!startRes.ok) {
    const errText = await startRes.text();
    throw new Error(`Sarvam Vision job start failed — HTTP ${startRes.status}: ${sanitizeErrorMessage(errText, apiKey)}`);
  }

  const startJson = (await startRes.json()) as { job_id?: string };
  const jobId = startJson.job_id;
  if (!jobId) {
    throw new Error("Sarvam Vision did not return a job_id.");
  }

  // Bounded poll (max ~22s to stay within serverless function timeout limits)
  for (let i = 0; i < 11; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    const statusRes = await fetchWithTimeout(
      `${SARVAM_BASE}/doc-ai/v1/job/${encodeURIComponent(jobId)}/status`,
      {
        method: "GET",
        headers: { "api-subscription-key": apiKey },
      },
      10000
    );

    if (!statusRes.ok) continue;
    const statusJson = (await statusRes.json()) as {
      status?: string;
      state?: string;
      error?: string;
    };
    const st = (statusJson.status ?? statusJson.state ?? "").toLowerCase();

    if (st === "completed" || st === "done" || st === "succeeded") {
      const resultsRes = await fetchWithTimeout(
        `${SARVAM_BASE}/doc-ai/v1/job/${encodeURIComponent(jobId)}/results`,
        {
          method: "GET",
          headers: { "api-subscription-key": apiKey },
        },
        12000
      );
      if (!resultsRes.ok) {
        const errText = await resultsRes.text();
        throw new Error(`Sarvam Vision results fetch failed — HTTP ${resultsRes.status}: ${sanitizeErrorMessage(errText, apiKey)}`);
      }
      const raw = (await resultsRes.json()) as {
        documents?: Array<{
          pages?: Array<{
            blocks?: Array<{ text?: string }>;
            markdown?: string;
            content?: string;
          }>;
        }>;
        pages?: Array<{ blocks?: Array<{ text?: string }>; markdown?: string; content?: string }>;
        markdown?: string;
        text?: string;
      };

      const extractedText = extractTextFromVisionResult(raw);
      return {
        extractedText: extractedText || "Document parsed (no readable text blocks detected).",
        modelUsed: "sarvam-vision",
        jobId,
      };
    }

    if (st === "failed" || st === "error") {
      throw new Error(`Sarvam Vision job failed: ${sanitizeErrorMessage(statusJson.error ?? "unknown", apiKey)}`);
    }
  }

  throw new Error(`Sarvam Vision job ${jobId} is still processing. Try again in a moment with a smaller image.`);
}

type VisionPage = {
  blocks?: Array<{ text?: string }>;
  markdown?: string;
  content?: string;
};

function extractTextFromPages(pages: VisionPage[]): string {
  const parts: string[] = [];
  for (const page of pages) {
    if (typeof page.markdown === "string" && page.markdown.trim()) {
      parts.push(page.markdown.trim());
    } else if (typeof page.content === "string" && page.content.trim()) {
      parts.push(page.content.trim());
    } else if (Array.isArray(page.blocks)) {
      const blockLines = page.blocks
        .map((b) => b.text?.trim())
        .filter((t): t is string => Boolean(t));
      if (blockLines.length) parts.push(blockLines.join("\n"));
    }
  }
  return parts.join("\n\n").trim();
}

function extractTextFromVisionResult(raw: {
  documents?: Array<{ pages?: VisionPage[] }>;
  pages?: VisionPage[];
  markdown?: string;
  text?: string;
}): string {
  if (typeof raw.markdown === "string" && raw.markdown.trim()) return raw.markdown.trim();
  if (typeof raw.text === "string" && raw.text.trim()) return raw.text.trim();
  if (Array.isArray(raw.documents) && raw.documents.length) {
    const docParts = raw.documents
      .map((doc) => (Array.isArray(doc.pages) ? extractTextFromPages(doc.pages) : ""))
      .filter(Boolean);
    if (docParts.length) return docParts.join("\n\n").trim();
  }
  if (Array.isArray(raw.pages)) {
    return extractTextFromPages(raw.pages);
  }
  return "";
}

export async function sarvamSummarizeNote(params: {
  apiKey: string;
  extractedText: string;
  targetLanguageCode: string;
}): Promise<{ summary: string; actionItems: string[]; spokenDigest: string; modelUsed: string }> {
  const { apiKey, extractedText, targetLanguageCode } = params;
  const lang = getLanguage(targetLanguageCode);

  const res = await fetchWithTimeout(`${SARVAM_BASE}/v2/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-subscription-key": apiKey,
    },
    body: JSON.stringify({
      model: "sarvam-105b-conversations",
      temperature: 0.2,
      max_tokens: 550,
      messages: [
        {
          role: "system",
          content: `You summarize Indian family handwritten notes, prescriptions, bills, or wedding invites.
Return ONLY valid JSON:
{
  "summary": "Clear 1-2 sentence English summary",
  "actionItems": ["Concrete items, medicines, times, or dates to act on"],
  "spokenDigest": "Warm 2-3 sentence spoken version written in ${lang.label} (${lang.code}) script so it sounds natural when read aloud to parents/elders"
}`,
        },
        {
          role: "user",
          content: extractedText.slice(0, 3000),
        },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Sarvam 105B note summary failed — HTTP ${res.status}: ${sanitizeErrorMessage(errText, apiKey)}`);
  }

  const data = (await res.json()) as {
    model?: string;
    choices?: Array<{ message?: { content?: string } }>;
  };

  const parsed = JSON.parse(stripCodeFences(data.choices?.[0]?.message?.content ?? "{}")) as {
    summary?: string;
    actionItems?: string[];
    spokenDigest?: string;
  };

  return {
    summary: String(parsed.summary ?? "Note extracted successfully."),
    actionItems: Array.isArray(parsed.actionItems)
      ? parsed.actionItems.map(String).filter(Boolean).slice(0, 8)
      : [],
    spokenDigest: String(parsed.spokenDigest ?? parsed.summary ?? ""),
    modelUsed: data.model ?? "sarvam-105b-conversations",
  };
}

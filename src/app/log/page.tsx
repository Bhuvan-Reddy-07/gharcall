"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookHeart,
  CheckCircle2,
  Loader2,
  Mic,
  Sparkles,
  Square,
  Upload,
} from "lucide-react";
import { useGharCall } from "@/lib/store";
import { INDIAN_LANGUAGES, getLanguage } from "@/lib/languages";
import { StatusBadge } from "@/components/StatusBadge";
import type { CallMood, DataSource, MemoryCard } from "@/lib/types";

interface ExtractedDraft {
  englishTranslation: string;
  summary: string;
  healthMentions: string[];
  promises: string[];
  dates: string[];
  nextCallTopics: string[];
  mood: CallMood;
  modelUsed: string;
  dataSource: DataSource;
}

const SAMPLE_PROMPTS = [
  {
    label: "Telugu · Amma's BP tablets",
    lang: "te-IN",
    text: "అమ్మా, Sunday BP tablets అయిపోతున్నాయి, మర్చిపోకుండా pharmacy నుండి order పెట్టు. నాన్న knee checkup కూడా Jan 4 న ఉంది.",
  },
  {
    label: "Hindi · Dadi missing you",
    lang: "hi-IN",
    text: "बेटा, तेरी आवाज़ सुने बहुत दिन हो गए। सर्दी बढ़ गई है, स्वेटर पहनना। संक्रांति पर तिल के लड्डू भिजवा दूँगी, hostel address भेज दे।",
  },
  {
    label: "Tamil · Appa proud of you",
    lang: "ta-IN",
    text: "Next week hackathon finish பண்ணிட்டு எனக்கு demo அனுப்பு. I'm really proud of you, Sunday call பண்ணு.",
  },
];

export default function VoiceLogPage() {
  const {
    members,
    apiHeaders,
    recordApiCall,
    addMemory,
    addStory,
    refreshPriorities,
  } = useGharCall();

  const [memberId, setMemberId] = useState(members[0]?.id ?? "");
  const [languageCode, setLanguageCode] = useState(members[0]?.language ?? "te-IN");
  const [mode, setMode] = useState<"codemix" | "transcribe" | "translate" | "verbatim" | "translit">("codemix");
  const [extractModel, setExtractModel] = useState<string>("sarvam-105b-conversations");
  const [transcript, setTranscript] = useState("");
  const [sttSource, setSttSource] = useState<DataSource | null>(null);
  const [sttModel, setSttModel] = useState("");

  const [recording, setRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioName, setAudioName] = useState("voice-note.webm");

  const [busyStt, setBusyStt] = useState(false);
  const [busyExtract, setBusyExtract] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [extracted, setExtracted] = useState<ExtractedDraft | null>(null);
  const [saveAsStory, setSaveAsStory] = useState(false);
  const [storyTitle, setStoryTitle] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const selectedMember = members.find((m) => m.id === memberId) ?? members[0];

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const startRecording = async () => {
    setErrorMsg("");
    setSavedNotice(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        setAudioBlob(blob);
        setAudioName(`recording-${Date.now()}.webm`);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecordSec(0);
      setRecording(true);
      timerRef.current = setInterval(() => {
        setRecordSec((s) => {
          if (s >= 29) {
            recorder.stop();
            setRecording(false);
            if (timerRef.current) clearInterval(timerRef.current);
            return 30;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      setErrorMsg(
        "Microphone access was blocked. You can upload an audio file or paste a voice-note transcript below."
      );
    }
  };

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const handleTranscribe = async (overrideBlob?: Blob, overrideName?: string) => {
    const fileToSend = overrideBlob ?? audioBlob;
    if (!fileToSend) {
      setErrorMsg("Record or upload a short audio clip first (up to 30 seconds).");
      return;
    }

    setBusyStt(true);
    setErrorMsg("");
    setSavedNotice(false);
    try {
      const fd = new FormData();
      fd.append("file", fileToSend, overrideName ?? audioName);
      fd.append("language_code", languageCode);
      fd.append("mode", mode);

      const res = await fetch("/api/transcribe", {
        method: "POST",
        headers: apiHeaders,
        body: fd,
      });

      const json = (await res.json()) as {
        transcript?: string;
        modelUsed?: string;
        dataSource?: DataSource;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(json.error ?? "Transcription failed.");
      }

      setTranscript(json.transcript ?? "");
      setSttSource(json.dataSource ?? "sample");
      setSttModel(json.modelUsed ?? "saaras:v4");
      if (json.dataSource === "live") recordApiCall("saaras");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not transcribe audio.");
    } finally {
      setBusyStt(false);
    }
  };

  const handleExtract = async () => {
    if (!transcript.trim() || !selectedMember) {
      setErrorMsg("Please record, upload, or paste a family call transcript first.");
      return;
    }

    setBusyExtract(true);
    setErrorMsg("");
    setSavedNotice(false);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...apiHeaders,
        },
        body: JSON.stringify({
          transcript,
          memberName: selectedMember.name,
          relation: selectedMember.relation,
          language: languageCode,
          model: extractModel,
        }),
      });

      const json = (await res.json()) as ExtractedDraft & { error?: string };
      if (!res.ok) {
        throw new Error(json.error ?? "Extraction failed.");
      }

      setExtracted(json);
      if (json.dataSource === "live") {
        recordApiCall(
          extractModel === "sarvam-105b-conversations" ? "sarvam105b" : "tokenFactory"
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not extract memory card.");
    } finally {
      setBusyExtract(false);
    }
  };

  const handleSave = async () => {
    if (!extracted || !selectedMember) return;
    const nowIso = new Date().toISOString();
    const memory: MemoryCard = {
      id: `mem-log-${Date.now()}`,
      memberId: selectedMember.id,
      createdAt: nowIso,
      language: languageCode === "auto" ? selectedMember.language : languageCode,
      sourceMode: mode,
      originalTranscript: transcript,
      englishTranslation: extracted.englishTranslation,
      summary: extracted.summary,
      healthMentions: extracted.healthMentions,
      promises: extracted.promises.map((text, idx) => ({
        id: `p-${Date.now()}-${idx}`,
        text,
        done: false,
      })),
      dates: extracted.dates,
      nextCallTopics: extracted.nextCallTopics,
      mood: extracted.mood,
      dataSource: extracted.dataSource,
      modelUsed: `${sttModel ? sttModel + " + " : ""}${extracted.modelUsed}`,
    };

    addMemory(memory);

    if (saveAsStory) {
      addStory({
        id: `st-${Date.now()}`,
        memberId: selectedMember.id,
        title: storyTitle.trim() || `${selectedMember.name}'s Story`,
        language: memory.language,
        originalText: transcript,
        englishText: extracted.englishTranslation,
        createdAt: nowIso,
        durationSec: Math.max(15, recordSec || 30),
        dataSource: extracted.dataSource,
      });
    }

    setSavedNotice(true);
    await refreshPriorities();
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#c8552e]">
          Saaras v4 + Sarvam 105B / Token Factory
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1f1916] mt-1">
          Voice Memory Log
        </h1>
        <p className="text-sm text-[#5f534b] mt-1.5 max-w-2xl">
          Drop a WhatsApp voice note or record a 30-second recap right after calling home. Saaras v4 understands 22 Indian languages & code-mixing; Sarvam 105B saves health notes, promises, and next-call topics.
        </p>
      </div>

      {/* Controls */}
      <div className="paper-card rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="block text-xs font-medium text-[#5f534b]">
            Who did you speak with?
            <select
              value={memberId}
              onChange={(e) => {
                const nextId = e.target.value;
                setMemberId(nextId);
                const nextMember = members.find((m) => m.id === nextId);
                if (nextMember) setLanguageCode(nextMember.language);
              }}
              className="mt-1 w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm text-[#1f1916]"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.relation})
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-medium text-[#5f534b]">
            Audio Language
            <select
              value={languageCode}
              onChange={(e) => setLanguageCode(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm text-[#1f1916]"
            >
              <option value="auto">Auto-detect</option>
              {INDIAN_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label} ({l.nativeLabel})
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-medium text-[#5f534b]">
            Saaras v4 Mode
            <select
              value={mode}
              onChange={(e) =>
                setMode(
                  e.target.value as
                    | "codemix"
                    | "transcribe"
                    | "translate"
                    | "verbatim"
                    | "translit"
                )
              }
              className="mt-1 w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm text-[#1f1916]"
            >
              <option value="codemix">Code-mix (Natural Indic + English)</option>
              <option value="transcribe">Transcribe (Native script)</option>
              <option value="translate">Translate directly to English</option>
              <option value="translit">Transliterate (Roman script)</option>
              <option value="verbatim">Verbatim (Exact words)</option>
            </select>
          </label>
        </div>

        {/* Record / Upload Box */}
        <div className="sand-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {recording ? (
              <button
                type="button"
                onClick={stopRecording}
                className="h-14 w-14 rounded-full bg-[#1f1916] text-white flex items-center justify-center cursor-pointer animate-pulse"
                aria-label="Stop recording"
              >
                <Square className="h-5 w-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void startRecording()}
                className="btn-primary h-14 w-14 rounded-full flex items-center justify-center cursor-pointer"
                aria-label="Start recording"
              >
                <Mic className="h-5 w-5" />
              </button>
            )}

            <div>
              <p className="text-sm font-semibold text-[#1f1916] tabular-nums">
                {recording
                  ? `Recording… ${recordSec}s / 30s`
                  : audioBlob
                    ? `Ready: ${audioName}`
                    : "Record a quick voice recap (max 30s)"}
              </p>
              <p className="text-xs text-[#6f6157]">
                Or upload any `.mp3`, `.wav`, `.m4a`, or `.ogg` WhatsApp voice note
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <label className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              Upload Audio
              <input
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setAudioBlob(file);
                    setAudioName(file.name);
                    setErrorMsg("");
                  }
                }}
              />
            </label>

            <button
              type="button"
              disabled={!audioBlob || busyStt}
              onClick={() => void handleTranscribe()}
              className="btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              {busyStt ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              Transcribe (Saaras v4)
            </button>
          </div>
        </div>

        {/* Sample quick-fill chips */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold text-[#5f534b]">
              Transcript / Call Note
            </label>
            {sttSource ? (
              <StatusBadge source={sttSource} label={sttModel || undefined} />
            ) : null}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_PROMPTS.map((sp) => (
              <button
                key={sp.label}
                type="button"
                onClick={() => {
                  setLanguageCode(sp.lang);
                  setTranscript(sp.text);
                  setErrorMsg("");
                }}
                className="rounded-full border border-[#e6dac9] bg-[#faf6f0] hover:bg-[#f2ebe0] px-2.5 py-1 text-[11px] text-[#5f534b] cursor-pointer"
              >
                Try: {sp.label}
              </button>
            ))}
          </div>

          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={4}
            placeholder="Record/upload audio above, or paste a Hindi/Telugu/Tamil/Hinglish voice note here..."
            className="w-full rounded-2xl border border-[#e6dac9] bg-[#faf6f0] p-3.5 text-sm text-[#1f1916] focus:outline-none focus:border-[#c8552e]"
          />
        </div>

        {errorMsg ? (
          <p className="rounded-xl bg-[#fceae4] border border-[#f0c5b6] px-3.5 py-2 text-xs text-[#9b3412]">
            {errorMsg}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-[#5f534b] cursor-pointer">
            <input
              type="checkbox"
              checked={saveAsStory}
              onChange={(e) => setSaveAsStory(e.target.checked)}
              className="accent-[#c8552e]"
            />
            <BookHeart className="h-3.5 w-3.5 text-[#c8552e]" />
            Also preserve as a Family Story card
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={extractModel}
              onChange={(e) => setExtractModel(e.target.value)}
              aria-label="Extraction model"
              className="rounded-full border border-[#e6dac9] bg-[#faf6f0] px-3.5 py-2 text-xs font-medium text-[#1f1916]"
            >
              <option value="sarvam-105b-conversations">Sarvam 105B (~282ms)</option>
              <option value="gemma4">Gemma 4 · Token Factory (~475ms)</option>
              <option value="qwen38-27b">Qwen 3.8 27B · Token Factory (~492ms)</option>
              <option value="glm5.3-flash">GLM 5.3 Flash · Token Factory (~636ms)</option>
            </select>
            <button
              type="button"
              disabled={busyExtract || !transcript.trim()}
              onClick={() => void handleExtract()}
              className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold cursor-pointer"
            >
              {busyExtract ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Extract Memory Card
            </button>
          </div>
        </div>

        {saveAsStory ? (
          <input
            value={storyTitle}
            onChange={(e) => setStoryTitle(e.target.value)}
            placeholder="Story title (e.g., Dadi's Mango Pickle Secret)"
            className="w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3.5 py-2 text-sm focus:outline-none focus:border-[#c8552e]"
          />
        ) : null}
      </div>

      {/* Extracted Memory Card Preview */}
      {extracted ? (
        <div className="paper-card rounded-3xl p-6 space-y-5 border-[#c8552e]/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1f1916]">
                Structured Family Memory
              </h2>
              <p className="text-xs text-[#6f6157]">
                {selectedMember?.name} · {getLanguage(languageCode).label} · {extracted.modelUsed}
              </p>
            </div>
            <StatusBadge source={extracted.dataSource} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="sand-card rounded-2xl p-4">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-[#8a7c71] mb-1">
                Summary
              </p>
              <p className="text-sm text-[#1f1916] leading-relaxed">{extracted.summary}</p>
            </div>

            <div className="sand-card rounded-2xl p-4">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-[#8a7c71] mb-1">
                English Translation
              </p>
              <p className="text-sm text-[#5f534b] leading-relaxed">
                {extracted.englishTranslation}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#faf6f0] border border-[#ede2d3] p-4">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-[#9b3412] mb-2">
                Health Mentions
              </p>
              {extracted.healthMentions.length ? (
                <ul className="space-y-1 text-xs text-[#1f1916]">
                  {extracted.healthMentions.map((h, i) => (
                    <li key={i}>• {h}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#8a7c71]">None mentioned</p>
              )}
            </div>

            <div className="rounded-2xl bg-[#faf6f0] border border-[#ede2d3] p-4">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-[#8a5713] mb-2">
                Promises You Made
              </p>
              {extracted.promises.length ? (
                <ul className="space-y-1 text-xs text-[#1f1916]">
                  {extracted.promises.map((p, i) => (
                    <li key={i}>• {p}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#8a7c71]">No open promises</p>
              )}
            </div>

            <div className="rounded-2xl bg-[#faf6f0] border border-[#ede2d3] p-4">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-[#225547] mb-2">
                Ask Next Time
              </p>
              <ul className="space-y-1 text-xs text-[#1f1916]">
                {extracted.nextCallTopics.map((t, i) => (
                  <li key={i}>• {t}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {savedNotice ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2f6f5e]">
                <CheckCircle2 className="h-4 w-4" />
                Saved to Family Vault & updated Call Circle priority!
              </span>
            ) : (
              <span className="text-xs text-[#6f6157]">
                Mood tag: <strong className="text-[#1f1916]">{extracted.mood}</strong>
              </span>
            )}
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={savedNotice}
              className="btn-primary rounded-full px-5 py-2.5 text-sm font-semibold cursor-pointer"
            >
              {savedNotice ? "Saved" : "Save to Family Vault"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  MessageCircle,
  Mic,
  Square,
  Volume2,
} from "lucide-react";
import { CORE_LANGUAGES, getLanguage } from "@/lib/languages";
import { getParentCopy } from "@/lib/parent-copy";
import { useGharCall } from "@/lib/store";
import { StatusBadge } from "@/components/StatusBadge";
import type { CallMood, DataSource } from "@/lib/types";

function makeParentId(prefix: string): string {
  return `${prefix}-${Date.now()}`;
}

function ParentModeInner() {
  const params = useSearchParams();
  const initialName = (params.get("name") ?? "Amma").slice(0, 40);
  const initialLang = params.get("lang") ?? "te-IN";

  const { members, apiHeaders, addMemory, liveReady, recordApiCall } = useGharCall();

  const [lang, setLang] = useState(
    CORE_LANGUAGES.some((l) => l.code === initialLang) ? initialLang : "te-IN"
  );
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const [speakingGreeting, setSpeakingGreeting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [transcript, setTranscript] = useState("");
  const [summary, setSummary] = useState("");
  const [savedSource, setSavedSource] = useState<DataSource | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const copy = getParentCopy(lang);
  const langMeta = getLanguage(lang);
  const greetingText = copy.greeting(initialName);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recorderRef.current?.state === "recording") {
        recorderRef.current.stop();
      }
    };
  }, []);

  const speakText = async (text: string) => {
    try {
      const res = await fetch("/api/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...apiHeaders },
        body: JSON.stringify({
          text,
          targetLanguageCode: lang,
          speaker: langMeta.v4Speaker,
        }),
      });
      const json = (await res.json()) as {
        audioBase64?: string | null;
        dataSource?: DataSource;
      };
      if (res.ok && json.audioBase64 && audioRef.current) {
        audioRef.current.src = `data:audio/wav;base64,${json.audioBase64}`;
        await audioRef.current.play();
        if (json.dataSource === "live") recordApiCall("bulbul");
        return;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang;
        window.speechSynthesis.speak(u);
      }
    } catch {
      // Quiet audio fallback
    }
  };

  const handlePlayGreeting = async () => {
    setSpeakingGreeting(true);
    await speakText(greetingText);
    setSpeakingGreeting(false);
  };

  const handleQuickReply = async (replyText: string) => {
    setErrorMsg("");
    setTranscript(replyText);
    setSummary("");
    setSavedSource(liveReady ? "live" : "sample");

    const targetMember =
      members.find((m) => m.name.toLowerCase() === initialName.toLowerCase()) ??
      members[0];
    if (targetMember) {
      addMemory({
        id: makeParentId("parent-quick"),
        memberId: targetMember.id,
        createdAt: new Date().toISOString(),
        language: lang,
        sourceMode: "transcribe",
        originalTranscript: replyText,
        englishTranslation: replyText,
        summary: `Quick check-in from ${initialName}`,
        healthMentions: [],
        promises: [],
        dates: [],
        nextCallTopics: ["Thank them for the quick check-in"],
        mood: "warm",
        dataSource: liveReady ? "live" : "sample",
        modelUsed: "parent-quick-reply + bulbul:v4-flash",
      });
    }

    await speakText(copy.savedAck);
  };

  const processAudio = async (blob: Blob) => {
    setBusy(true);
    setErrorMsg("");
    try {
      const fd = new FormData();
      fd.append("file", blob, `${makeParentId("parent")}.webm`);
      fd.append("language_code", lang);
      fd.append("mode", "codemix");

      const sttRes = await fetch("/api/transcribe", {
        method: "POST",
        headers: apiHeaders,
        body: fd,
      });
      const sttJson = (await sttRes.json()) as {
        transcript?: string;
        dataSource?: DataSource;
        modelUsed?: string;
        error?: string;
      };
      if (!sttRes.ok) throw new Error(sttJson.error ?? "Could not hear audio.");
      const text = (sttJson.transcript ?? "").trim();
      setTranscript(text);
      if (sttJson.dataSource === "live") recordApiCall("saaras");

      const extRes = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...apiHeaders },
        body: JSON.stringify({
          transcript: text || greetingText,
          memberName: initialName,
          relation: "Family",
          language: lang,
          model: "sarvam-105b-conversations",
        }),
      });
      const extJson = (await extRes.json()) as {
        englishTranslation?: string;
        summary?: string;
        healthMentions?: string[];
        promises?: string[];
        dates?: string[];
        nextCallTopics?: string[];
        mood?: CallMood;
        modelUsed?: string;
        dataSource?: DataSource;
      };
      if (extRes.ok) {
        setSummary(extJson.summary ?? "");
        const source = extJson.dataSource ?? sttJson.dataSource ?? "sample";
        setSavedSource(source);
        if (extJson.dataSource === "live") recordApiCall("sarvam105b");

        const targetMember =
          members.find((m) => m.name.toLowerCase() === initialName.toLowerCase()) ??
          members[0];

        if (targetMember && text) {
          addMemory({
            id: makeParentId("parent"),
            memberId: targetMember.id,
            createdAt: new Date().toISOString(),
            language: lang,
            sourceMode: "codemix",
            originalTranscript: text,
            englishTranslation: extJson.englishTranslation ?? text,
            summary: extJson.summary ?? "Parent voice reply saved.",
            healthMentions: extJson.healthMentions ?? [],
            promises: (extJson.promises ?? []).map((p, idx) => ({
              id: `${makeParentId("pp")}-${idx}`,
              text: p,
              done: false,
            })),
            dates: extJson.dates ?? [],
            nextCallTopics: extJson.nextCallTopics ?? [],
            mood: extJson.mood ?? "warm",
            dataSource: source,
            modelUsed: `${sttJson.modelUsed ?? "saaras:v4"} + ${extJson.modelUsed ?? "sarvam-105b-conversations"}`,
          });
        }
      }

      await speakText(copy.savedAck);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleMicClick = async () => {
    setErrorMsg("");
    if (recording) {
      if (timerRef.current) clearInterval(timerRef.current);
      recorderRef.current?.stop();
      setRecording(false);
      return;
    }

    setTranscript("");
    setSummary("");
    setSavedSource(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: rec.mimeType || "audio/webm",
        });
        stream.getTracks().forEach((t) => t.stop());
        void processAudio(blob);
      };
      rec.start();
      recorderRef.current = rec;
      setSeconds(0);
      setRecording(true);
      timerRef.current = setInterval(() => {
        setSeconds((s) => {
          if (s >= 29) {
            rec.stop();
            setRecording(false);
            if (timerRef.current) clearInterval(timerRef.current);
            return 30;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      setErrorMsg("Please allow microphone access to record your voice note.");
    }
  };

  const waHref = `https://wa.me/?text=${encodeURIComponent(
    `${initialName}: ${transcript}${summary ? `\n\n(${summary})` : ""}`
  )}`;

  return (
    <div className="min-h-screen px-4 py-8 sm:py-12 flex flex-col items-center justify-between max-w-xl mx-auto">
      <audio ref={audioRef} className="hidden" />

      <div className="w-full space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#c8552e] text-white flex items-center justify-center font-display text-lg font-bold">
              ग
            </div>
            <span className="font-display text-2xl font-semibold text-[#1f1916]">
              GharCall
            </span>
          </div>
          <StatusBadge source={liveReady ? "live" : "sample"} />
        </div>

        {/* Language Pills — all 12 core Indic voice languages */}
        <div className="flex flex-wrap gap-1.5" aria-label={copy.switchPrompt}>
          {CORE_LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLang(l.code)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium cursor-pointer transition-colors ${
                lang === l.code
                  ? "bg-[#1f1916] text-[#faf6f0]"
                  : "bg-white border border-[#e6dac9] text-[#5f534b]"
              }`}
            >
              {l.nativeLabel}
            </button>
          ))}
        </div>

        {/* Big Warm Greeting Card */}
        <div className="paper-card rounded-3xl p-6 sm:p-8 text-center space-y-5">
          <p className="font-display text-3xl sm:text-4xl font-semibold text-[#1f1916] leading-snug">
            {greetingText}
          </p>

          <button
            type="button"
            disabled={speakingGreeting}
            onClick={() => void handlePlayGreeting()}
            className="btn-secondary inline-flex items-center gap-2 rounded-full px-6 py-3 text-base font-semibold cursor-pointer"
          >
            {speakingGreeting ? (
              <Loader2 className="h-5 w-5 animate-spin text-[#c8552e]" />
            ) : (
              <Volume2 className="h-5 w-5 text-[#c8552e]" />
            )}
            {copy.listenBtn}
          </button>

          {/* GIANT Elder-Friendly Mic Button */}
          <div className="pt-4 flex flex-col items-center gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleMicClick()}
              className={`h-36 w-36 rounded-full flex items-center justify-center text-white shadow-xl transition-transform cursor-pointer active:scale-95 ${
                recording
                  ? "bg-[#1f1916] animate-pulse ring-8 ring-[#c8552e]/30"
                  : busy
                    ? "bg-[#8a7c71]"
                    : "bg-[#c8552e] hover:bg-[#a63f1e]"
              }`}
              aria-label={recording ? copy.tapStop : copy.tapSpeak}
            >
              {busy ? (
                <Loader2 className="h-14 w-14 animate-spin" />
              ) : recording ? (
                <Square className="h-14 w-14" />
              ) : (
                <Mic className="h-16 w-16" />
              )}
            </button>
            <p className="text-xl font-bold text-[#1f1916] tabular-nums">
              {busy
                ? copy.processing
                : recording
                  ? `${copy.tapStop} · ${seconds}s`
                  : copy.tapSpeak}
            </p>
          </div>

          <div className="pt-3 border-t border-[#efe5d7] space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8a7c71]">
              {copy.quickLabel}
            </p>
            <div className="flex flex-col gap-2">
              {copy.quickReplies.map((reply) => (
                <button
                  key={reply}
                  type="button"
                  disabled={busy || recording}
                  onClick={() => void handleQuickReply(reply)}
                  className="w-full rounded-2xl border border-[#e6dac9] bg-[#faf6f0] hover:bg-[#f2ebe0] px-4 py-3 text-base font-medium text-[#1f1916] cursor-pointer transition-colors"
                >
                  {reply}
                </button>
              ))}
            </div>
          </div>
        </div>

        {errorMsg ? (
          <p className="rounded-2xl bg-[#fceae4] border border-[#f0c5b6] p-4 text-base text-[#9b3412] text-center">
            {errorMsg}
          </p>
        ) : null}

        {transcript ? (
          <div className="paper-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-base font-bold text-[#225547]">
                <CheckCircle2 className="h-5 w-5" />
                {copy.savedTitle}
              </span>
              {savedSource ? <StatusBadge source={savedSource} /> : null}
            </div>
            <p className="text-lg text-[#1f1916] leading-relaxed bg-[#faf6f0] rounded-2xl p-4">
              {transcript}
            </p>
            {summary ? (
              <p className="text-sm text-[#5f534b]">{summary}</p>
            ) : null}
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-base font-semibold"
            >
              <MessageCircle className="h-5 w-5" />
              {copy.sendWhatsApp}
            </a>
          </div>
        ) : null}
      </div>

      <Link
        href="/"
        className="mt-8 text-xs font-medium text-[#8a7c71] hover:text-[#c8552e] underline-offset-2 hover:underline"
      >
        {copy.backLink}
      </Link>
    </div>
  );
}

export default function ParentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-[#5f534b]">
          Loading…
        </div>
      }
    >
      <ParentModeInner />
    </Suspense>
  );
}

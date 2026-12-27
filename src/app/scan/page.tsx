"use client";

import { useState } from "react";
import {
  BookmarkPlus,
  CheckCircle2,
  Loader2,
  ScanText,
  Upload,
  Volume2,
} from "lucide-react";
import { useGharCall } from "@/lib/store";
import { INDIAN_LANGUAGES, getLanguage } from "@/lib/languages";
import { StatusBadge } from "@/components/StatusBadge";
import { AudioPlayer } from "@/components/AudioPlayer";
import type { DataSource, ScannedNote } from "@/lib/types";

function makeScanId(prefix: string): string {
  return `${prefix}-${Date.now()}`;
}

export default function ScanPage() {
  const {
    members,
    scans,
    apiHeaders,
    recordApiCall,
    addScan,
    addMemory,
    refreshPriorities,
  } = useGharCall();

  const [memberId, setMemberId] = useState(members[0]?.id ?? "");
  const [languageCode, setLanguageCode] = useState(members[0]?.language ?? "te-IN");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [busyScan, setBusyScan] = useState(false);
  const [busySpeak, setBusySpeak] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState<ScannedNote | null>(scans[0] ?? null);

  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [audioLabel, setAudioLabel] = useState("");
  const [savedToVault, setSavedToVault] = useState(false);

  const handleFileChange = (picked: File | null) => {
    setFile(picked);
    setErrorMsg("");
    setAudioBase64(null);
    if (picked && picked.type.startsWith("image/")) {
      const url = URL.createObjectURL(picked);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleScan = async () => {
    if (!file) {
      setErrorMsg("Upload a photo or PDF of a prescription, grocery slip, or invite first.");
      return;
    }
    setBusyScan(true);
    setErrorMsg("");
    setAudioBase64(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("language_code", languageCode);

      const res = await fetch("/api/scan", {
        method: "POST",
        headers: apiHeaders,
        body: fd,
      });

      const json = (await res.json()) as {
        extractedText?: string;
        summary?: string;
        actionItems?: string[];
        spokenDigest?: string;
        modelUsed?: string;
        dataSource?: DataSource;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error ?? "Could not parse document.");

      const saved: ScannedNote = {
        id: makeScanId("sc"),
        memberId,
        createdAt: new Date().toISOString(),
        fileName: file.name,
        language: languageCode,
        extractedText: json.extractedText ?? "",
        summary: json.summary ?? "",
        actionItems: json.actionItems ?? [],
        spokenDigest: json.spokenDigest ?? "",
        dataSource: json.dataSource ?? "sample",
        modelUsed: json.modelUsed ?? "sarvam-vision",
      };

      setResult(saved);
      setSavedToVault(false);
      addScan(saved);
      if (json.dataSource === "live") {
        recordApiCall("vision");
        recordApiCall("sarvam105b");
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Scan failed.");
    } finally {
      setBusyScan(false);
    }
  };

  const handleSaveToVault = async () => {
    if (!result || !result.actionItems.length) return;
    addMemory({
      id: makeScanId("mem-scan"),
      memberId: result.memberId || members[0]?.id || "mem-amma",
      createdAt: new Date().toISOString(),
      language: result.language,
      sourceMode: "transcribe",
      originalTranscript: result.extractedText.slice(0, 600),
      englishTranslation: result.summary,
      summary: `Scanned note (${result.fileName}): ${result.summary}`,
      healthMentions: result.actionItems.slice(0, 4),
      promises: result.actionItems.map((item, idx) => ({
        id: `${makeScanId("sp")}-${idx}`,
        text: item,
        done: false,
      })),
      dates: [],
      nextCallTopics: result.actionItems.slice(0, 3),
      mood: "health_care",
      dataSource: result.dataSource,
      modelUsed: result.modelUsed,
    });
    setSavedToVault(true);
    await refreshPriorities();
  };

  const handleSpeakDigest = async () => {
    if (!result?.spokenDigest) return;
    setBusySpeak(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/speak", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...apiHeaders,
        },
        body: JSON.stringify({
          text: result.spokenDigest,
          targetLanguageCode: result.language,
        }),
      });
      const json = (await res.json()) as {
        audioBase64?: string | null;
        modelUsed?: string;
        speakerUsed?: string;
        dataSource?: DataSource;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error ?? "Could not generate audio.");
      setAudioBase64(json.audioBase64 ?? null);
      setAudioLabel(`${json.modelUsed ?? "bulbul"} · ${json.speakerUsed ?? ""}`);
      if (json.dataSource === "live") recordApiCall("bulbul");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "TTS failed.");
    } finally {
      setBusySpeak(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#2f6f5e]">
          Sarvam Vision + Sarvam 105B + Bulbul
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1f1916] mt-1">
          Family Note Scanner
        </h1>
        <p className="text-sm text-[#5f534b] mt-1.5 max-w-2xl">
          Snap a handwritten medicine slip, grocery list, or wedding invite from home. Sarvam Vision extracts regional script, Sarvam 105B builds your checklist, and Bulbul reads it aloud in their language.
        </p>
      </div>

      <div className="paper-card rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block text-xs font-medium text-[#5f534b]">
            Related Family Member
            <select
              value={memberId}
              onChange={(e) => {
                setMemberId(e.target.value);
                const m = members.find((x) => x.id === e.target.value);
                if (m) setLanguageCode(m.language);
              }}
              className="mt-1 w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.relation})
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-medium text-[#5f534b]">
            Document & Spoken Digest Language
            <select
              value={languageCode}
              onChange={(e) => setLanguageCode(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm"
            >
              {INDIAN_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label} ({l.nativeLabel})
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="sand-card rounded-2xl border-dashed border-2 border-[#d8c8b3] hover:border-[#2f6f5e] transition-colors p-6 flex flex-col items-center justify-center gap-2 cursor-pointer text-center">
          <Upload className="h-7 w-7 text-[#2f6f5e]" />
          <span className="text-sm font-semibold text-[#1f1916]">
            {file ? file.name : "Upload photo (PNG/JPG) or PDF note"}
          </span>
          <span className="text-xs text-[#6f6157]">
            Supports handwritten Indian scripts, tables, prescriptions & wedding invites (max 8 MB)
          </span>
          <input
            type="file"
            accept="image/*,application/pdf"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
          />
        </label>

        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="Uploaded family note preview"
            className="max-h-56 rounded-2xl border border-[#e6dac9] object-contain mx-auto"
          />
        ) : null}

        {errorMsg ? (
          <p className="rounded-xl bg-[#fceae4] border border-[#f0c5b6] px-3.5 py-2 text-xs text-[#9b3412]">
            {errorMsg}
          </p>
        ) : null}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => void handleScan()}
            disabled={busyScan || !file}
            className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold cursor-pointer"
          >
            {busyScan ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ScanText className="h-4 w-4" />
            )}
            {busyScan ? "Parsing with Sarvam Vision…" : "Scan & Summarize"}
          </button>
        </div>
      </div>

      {result ? (
        <div className="paper-card rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1f1916]">
                {result.fileName}
              </h2>
              <p className="text-xs text-[#6f6157]">
                {getLanguage(result.language).label} · {result.modelUsed}
              </p>
            </div>
            <StatusBadge source={result.dataSource} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="sand-card rounded-2xl p-4 space-y-1.5">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-[#8a7c71]">
                Extracted Text (Sarvam Vision)
              </p>
              <pre className="whitespace-pre-wrap text-xs text-[#1f1916] font-sans leading-relaxed">
                {result.extractedText}
              </pre>
            </div>

            <div className="rounded-2xl bg-[#faf6f0] border border-[#ede2d3] p-4 space-y-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[#2f6f5e] mb-1">
                  Summary
                </p>
                <p className="text-sm text-[#1f1916]">{result.summary}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[#8a5713] mb-1.5">
                  Action Checklist
                </p>
                <ul className="space-y-1.5">
                  {result.actionItems.map((item, idx) => (
                    <li
                      key={idx}
                      className="text-xs text-[#1f1916] flex items-start gap-2"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#2f6f5e] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                {result.actionItems.length ? (
                  <button
                    type="button"
                    disabled={savedToVault}
                    onClick={() => void handleSaveToVault()}
                    className="mt-3 btn-secondary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    {savedToVault ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#2f6f5e]" />
                        Added to Call Circle Promises
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-3.5 w-3.5 text-[#c8552e]" />
                        Save Checklist to Call Circle
                      </>
                    )}
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          <div className="sand-card rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#1f1916]">
                Spoken Digest ({getLanguage(result.language).nativeLabel})
              </p>
              <button
                type="button"
                onClick={() => void handleSpeakDigest()}
                disabled={busySpeak}
                className="btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer"
              >
                {busySpeak ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
                Read Aloud (Bulbul)
              </button>
            </div>
            <p className="text-sm text-[#1f1916] leading-relaxed">
              {result.spokenDigest}
            </p>
            <AudioPlayer
              audioBase64={audioBase64}
              fallbackText={result.spokenDigest}
              languageCode={result.language}
              label="Spoken Family Note Digest"
              speakerLabel={audioLabel || undefined}
              downloadName="gharcall-note-digest.wav"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

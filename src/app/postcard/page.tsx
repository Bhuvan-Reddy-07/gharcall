"use client";

import { useState } from "react";
import {
  Languages,
  Loader2,
  MessageCircle,
  Sparkles,
  Volume2,
} from "lucide-react";
import { useGharCall } from "@/lib/store";
import {
  CORE_LANGUAGES,
  INDIAN_LANGUAGES,
  V3_SPEAKERS,
  getLanguage,
} from "@/lib/languages";
import { AudioPlayer } from "@/components/AudioPlayer";
import { StatusBadge } from "@/components/StatusBadge";
import type { DataSource } from "@/lib/types";

const QUICK_DRAFTS = [
  {
    label: "Stuck in lab",
    text: "Sorry Amma, stuck in the lab late tonight. I ate dinner — will call you tomorrow at 7 PM!",
  },
  {
    label: "Thinking of you",
    text: "Just wanted to tell you I miss home cooking and I love you. Free this Sunday morning for a long call!",
  },
  {
    label: "Medicine reminder",
    text: "Please don't forget your morning BP tablet after breakfast. I already ordered next month's refill.",
  },
];

export default function PostcardPage() {
  const { members, postcards, apiHeaders, recordApiCall, addPostcard } =
    useGharCall();

  const [memberId, setMemberId] = useState(members[0]?.id ?? "");
  const selectedMember = members.find((m) => m.id === memberId) ?? members[0];
  const [targetLang, setTargetLang] = useState(selectedMember?.language ?? "te-IN");
  const [draftText, setDraftText] = useState(QUICK_DRAFTS[0].text);
  const [speaker, setSpeaker] = useState("auto");
  const [pace, setPace] = useState(0.98);

  const [busyTranslate, setBusyTranslate] = useState(false);
  const [busySpeak, setBusySpeak] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [warmText, setWarmText] = useState("");
  const [formalText, setFormalText] = useState<string | null>(null);
  const [translateModel, setTranslateModel] = useState("");
  const [translateSource, setTranslateSource] = useState<DataSource | null>(null);

  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [ttsModel, setTtsModel] = useState("");
  const [ttsSource, setTtsSource] = useState<DataSource | null>(null);

  const langMeta = getLanguage(targetLang);

  const handleTranslate = async () => {
    if (!draftText.trim()) return;
    setBusyTranslate(true);
    setErrorMsg("");
    setAudioBase64(null);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...apiHeaders,
        },
        body: JSON.stringify({
          text: draftText,
          targetLanguageCode: targetLang,
          compareFormal: true,
        }),
      });
      const json = (await res.json()) as {
        translatedText?: string;
        formalComparison?: string | null;
        modelUsed?: string;
        dataSource?: DataSource;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error ?? "Translation failed.");

      setWarmText(json.translatedText ?? "");
      setFormalText(json.formalComparison ?? null);
      setTranslateModel(json.modelUsed ?? "mayura:v1");
      setTranslateSource(json.dataSource ?? "sample");
      if (json.dataSource === "live") recordApiCall("mayura");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Translation failed.");
    } finally {
      setBusyTranslate(false);
    }
  };

  const handleGenerateVoice = async () => {
    const textToSpeak = (warmText || draftText).trim();
    if (!textToSpeak) return;
    setBusySpeak(true);
    setErrorMsg("");
    try {
      const chosenSpeaker =
        speaker === "auto" ? langMeta.v4Speaker : speaker;
      const res = await fetch("/api/speak", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...apiHeaders,
        },
        body: JSON.stringify({
          text: textToSpeak,
          targetLanguageCode: targetLang,
          speaker: chosenSpeaker,
          pace,
        }),
      });
      const json = (await res.json()) as {
        audioBase64?: string | null;
        modelUsed?: string;
        speakerUsed?: string;
        dataSource?: DataSource;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error ?? "Voice synthesis failed.");

      setAudioBase64(json.audioBase64 ?? null);
      setTtsModel(`${json.modelUsed ?? "bulbul"} · ${json.speakerUsed ?? speaker}`);
      setTtsSource(json.dataSource ?? "sample");
      if (json.dataSource === "live") recordApiCall("bulbul");

      if (selectedMember && warmText) {
        addPostcard({
          id: `pc-${Date.now()}`,
          memberId: selectedMember.id,
          createdAt: new Date().toISOString(),
          draftText,
          translatedText: warmText,
          formalComparison: formalText,
          targetLanguage: targetLang,
          mood: "warm",
          speaker: json.speakerUsed ?? speaker,
          modelUsed: `${translateModel} + ${json.modelUsed ?? "bulbul"}`,
          dataSource: json.dataSource ?? "sample",
        });
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Voice synthesis failed.");
    } finally {
      setBusySpeak(false);
    }
  };

  const shareText = warmText || draftText;
  const whatsappUrl = selectedMember?.phone
    ? `https://wa.me/${selectedMember.phone.replace(/\D/g, "")}?text=${encodeURIComponent(shareText)}`
    : `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#b46d0c]">
          Mayura v1 + Sarvam Translate + Bulbul v4 Flash
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1f1916] mt-1">
          Voice Postcard Studio
        </h1>
        <p className="text-sm text-[#5f534b] mt-1.5 max-w-2xl">
          Too busy to talk right now? Send a warm spoken note in their mother tongue — compare colloquial <strong>Mayura v1</strong> against formal translation so it sounds like <em>you</em>, not a textbook.
        </p>
      </div>

      <div className="paper-card rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="block text-xs font-medium text-[#5f534b]">
            Send To
            <select
              value={memberId}
              onChange={(e) => {
                setMemberId(e.target.value);
                const m = members.find((x) => x.id === e.target.value);
                if (m) setTargetLang(m.language);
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
            Target Language
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm"
            >
              <optgroup label="Voice + Colloquial (11 languages)">
                {CORE_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label} ({l.nativeLabel})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Formal Text Only (Sarvam Translate)">
                {INDIAN_LANGUAGES.filter((l) => !l.mayuraSupported).map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label} ({l.nativeLabel})
                  </option>
                ))}
              </optgroup>
            </select>
          </label>

          <label className="block text-xs font-medium text-[#5f534b]">
            Bulbul Voice Persona
            <select
              value={speaker}
              onChange={(e) => setSpeaker(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm"
            >
              <option value="auto">
                Auto ({langMeta.label} · {langMeta.v4Speaker})
              </option>
              <optgroup label="Bulbul v4 Flash Regional Personas (12 languages)">
                {CORE_LANGUAGES.map((l) => (
                  <option key={l.v4Speaker} value={l.v4Speaker}>
                    {l.label} ({l.nativeLabel}) — {l.v4Speaker}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Bulbul v3 Fallback Voices">
                {V3_SPEAKERS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_DRAFTS.map((d) => (
              <button
                key={d.label}
                type="button"
                onClick={() => setDraftText(d.text)}
                className="rounded-full border border-[#e6dac9] bg-[#faf6f0] hover:bg-[#f2ebe0] px-3 py-1 text-[11px] text-[#5f534b] cursor-pointer"
              >
                {d.label}
              </button>
            ))}
          </div>

          <textarea
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            rows={3}
            maxLength={600}
            placeholder="Write in English, Hinglish, or any Indian language..."
            className="w-full rounded-2xl border border-[#e6dac9] bg-[#faf6f0] p-3.5 text-sm text-[#1f1916] focus:outline-none focus:border-[#c8552e]"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs text-[#6f6157]">
              Pace:
              <input
                type="range"
                min={0.8}
                max={1.2}
                step={0.05}
                value={pace}
                onChange={(e) => setPace(Number(e.target.value))}
                className="accent-[#c8552e]"
              />
              <span className="tabular-nums font-medium">{pace.toFixed(2)}x</span>
            </label>

            <button
              type="button"
              onClick={() => void handleTranslate()}
              disabled={busyTranslate || !draftText.trim()}
              className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold cursor-pointer"
            >
              {busyTranslate ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Languages className="h-4 w-4" />
              )}
              Translate & Compare
            </button>
          </div>
        </div>

        {errorMsg ? (
          <p className="rounded-xl bg-[#fceae4] border border-[#f0c5b6] px-3.5 py-2 text-xs text-[#9b3412]">
            {errorMsg}
          </p>
        ) : null}
      </div>

      {/* Side-by-side Warm vs Formal comparison */}
      {warmText ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="paper-card rounded-3xl p-5 border-[#c8552e]/40 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#c8552e]">
                <Sparkles className="h-3.5 w-3.5" />
                Warm Family Tone (Mayura v1)
              </span>
              {translateSource ? <StatusBadge source={translateSource} /> : null}
            </div>
            <p className="text-lg leading-relaxed text-[#1f1916] font-medium">
              {warmText}
            </p>
            <p className="text-[11px] text-[#8a7c71]">
              Natural, conversational phrasing suited for parents & grandparents.
            </p>
          </div>

          <div className="sand-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#5f534b]">
                Formal Comparison (Sarvam Translate)
              </span>
              <span className="text-[11px] text-[#8a7c71]">{langMeta.nativeLabel}</span>
            </div>
            <p className="text-base leading-relaxed text-[#5f534b]">
              {formalText ?? "Formal comparison available for the 11 core Mayura languages."}
            </p>
            <p className="text-[11px] text-[#8a7c71]">
              Stiffer textbook register — notice the warmth difference!
            </p>
          </div>
        </div>
      ) : null}

      {/* Synthesize Audio + Share */}
      {warmText ? (
        <div className="paper-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1f1916]">
                Spoken Postcard
              </h2>
              <p className="text-xs text-[#6f6157]">
                {ttsModel || `Target: ${langMeta.label} (${langMeta.code})`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleGenerateVoice()}
                disabled={busySpeak}
                className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold cursor-pointer"
              >
                {busySpeak ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
                Synthesize Voice (Bulbul)
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium"
              >
                <MessageCircle className="h-4 w-4 text-[#2f6f5e]" />
                Share on WhatsApp
              </a>
            </div>
          </div>

          {ttsSource ? (
            <AudioPlayer
              audioBase64={audioBase64}
              fallbackText={warmText}
              languageCode={targetLang}
              label={`Postcard for ${selectedMember?.name ?? "Family"}`}
              speakerLabel={ttsModel}
              downloadName={`gharcall-${selectedMember?.name.toLowerCase() ?? "family"}-${langMeta.tag}.wav`}
            />
          ) : null}
        </div>
      ) : null}

      {/* Recent Postcards */}
      {postcards.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#1f1916]">
            Recent Postcards
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {postcards.slice(0, 4).map((pc) => {
              const member = members.find((m) => m.id === pc.memberId);
              return (
                <div key={pc.id} className="paper-card rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1f1916]">
                      To {member?.name ?? "Family"} · {getLanguage(pc.targetLanguage).nativeLabel}
                    </span>
                    <StatusBadge source={pc.dataSource} />
                  </div>
                  <p className="text-sm text-[#1f1916] leading-relaxed">{pc.translatedText}</p>
                  <p className="text-[11px] text-[#8a7c71]">{pc.draftText}</p>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}

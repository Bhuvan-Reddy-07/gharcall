"use client";

import { useMemo, useState } from "react";
import {
  BookHeart,
  CheckCircle2,
  Circle,
  HeartPulse,
  Search,
} from "lucide-react";
import { useGharCall } from "@/lib/store";
import { formatRelativeDays, getLanguage } from "@/lib/languages";
import { StatusBadge } from "@/components/StatusBadge";
import { AudioPlayer } from "@/components/AudioPlayer";

type TabKey = "all" | "promises" | "health" | "stories";

export default function VaultPage() {
  const { members, memories, stories, nowMs, togglePromise } = useGharCall();
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();

  const filteredMemories = useMemo(() => {
    return memories.filter((mem) => {
      if (tab === "health" && mem.healthMentions.length === 0) return false;
      if (tab === "promises" && mem.promises.length === 0) return false;
      if (!q) return true;
      const member = members.find((m) => m.id === mem.memberId);
      return [
        member?.name ?? "",
        mem.originalTranscript,
        mem.englishTranslation,
        mem.summary,
        ...mem.healthMentions,
        ...mem.promises.map((p) => p.text),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [memories, members, tab, q]);

  const filteredStories = useMemo(() => {
    if (!q) return stories;
    return stories.filter((s) =>
      [s.title, s.originalText, s.englishText].join(" ").toLowerCase().includes(q)
    );
  }, [stories, q]);

  const TABS: { key: TabKey; label: string }[] = [
    { key: "all", label: `All Memories (${memories.length})` },
    { key: "promises", label: "Promises" },
    { key: "health", label: "Health Notes" },
    { key: "stories", label: `Family Stories (${stories.length})` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5b5f97]">
            Private Browser-Local Archive
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1f1916] mt-1">
            Family Vault
          </h1>
          <p className="text-sm text-[#5f534b] mt-1">
            Every small promise, health detail, and grandparent story — preserved in both their voice and English.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-4 w-4 text-[#8a7c71] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search memories..."
            className="w-full rounded-full border border-[#e6dac9] bg-white pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-[#c8552e]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
              tab === t.key
                ? "bg-[#1f1916] text-[#faf6f0]"
                : "bg-white border border-[#e6dac9] text-[#5f534b] hover:bg-[#f2ebe0]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "stories" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredStories.map((st) => {
            const member = members.find((m) => m.id === st.memberId);
            const lang = getLanguage(st.language);
            return (
              <article key={st.id} className="paper-card rounded-3xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#d98a1f]">
                      <BookHeart className="h-3.5 w-3.5" />
                      {member?.name ?? "Family"} · {lang.nativeLabel}
                    </span>
                    <h2 className="font-display text-2xl font-semibold text-[#1f1916] mt-1">
                      {st.title}
                    </h2>
                  </div>
                  <StatusBadge source={st.dataSource} />
                </div>

                <blockquote className="text-sm text-[#1f1916] leading-relaxed bg-[#faf6f0] rounded-2xl p-4 border-l-4 border-[#d98a1f]">
                  {st.originalText}
                </blockquote>
                <p className="text-xs text-[#5f534b] leading-relaxed">
                  {st.englishText}
                </p>

                <AudioPlayer
                  fallbackText={st.originalText}
                  languageCode={st.language}
                  label={`Listen in ${lang.label}`}
                />
              </article>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredMemories.length === 0 ? (
            <div className="sand-card rounded-2xl p-8 text-center text-sm text-[#6f6157]">
              No matching memories yet. Log a voice note to grow your archive.
            </div>
          ) : (
            filteredMemories.map((mem) => {
              const member = members.find((m) => m.id === mem.memberId);
              const lang = getLanguage(mem.language);
              return (
                <article key={mem.id} className="paper-card rounded-3xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="h-9 w-9 rounded-full text-white text-xs font-semibold flex items-center justify-center"
                        style={{ backgroundColor: member?.accentHex ?? "#c8552e" }}
                      >
                        {member?.initials ?? "FM"}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#1f1916]">
                          {member?.name ?? "Family"}{" "}
                          <span className="text-[#8a7c71] font-normal">
                            · {lang.nativeLabel} · {formatRelativeDays(mem.createdAt, nowMs)}
                          </span>
                        </p>
                        <p className="text-[11px] text-[#8a7c71]">{mem.modelUsed}</p>
                      </div>
                    </div>
                    <StatusBadge source={mem.dataSource} />
                  </div>

                  <p className="text-sm font-medium text-[#1f1916] leading-relaxed">
                    {mem.summary}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="bg-[#faf6f0] rounded-2xl p-3.5 text-[#1f1916] leading-relaxed">
                      <p className="text-[10px] uppercase font-semibold tracking-wider text-[#8a7c71] mb-1">
                        Original Transcript ({mem.sourceMode})
                      </p>
                      {mem.originalTranscript}
                    </div>
                    <div className="bg-[#faf6f0] rounded-2xl p-3.5 text-[#5f534b] leading-relaxed">
                      <p className="text-[10px] uppercase font-semibold tracking-wider text-[#8a7c71] mb-1">
                        English Translation
                      </p>
                      {mem.englishTranslation}
                    </div>
                  </div>

                  {mem.healthMentions.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {mem.healthMentions.map((h, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 rounded-full bg-[#fceae4] text-[#9b3412] px-2.5 py-1 text-[11px] font-medium"
                        >
                          <HeartPulse className="h-3 w-3" />
                          {h}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  {mem.promises.length > 0 ? (
                    <div className="space-y-1.5 pt-1">
                      {mem.promises.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => togglePromise(mem.id, p.id)}
                          className="w-full text-left flex items-center gap-2 rounded-xl px-3 py-2 text-xs hover:bg-[#f2ebe0] cursor-pointer transition-colors"
                        >
                          {p.done ? (
                            <CheckCircle2 className="h-4 w-4 text-[#2f6f5e] shrink-0" />
                          ) : (
                            <Circle className="h-4 w-4 text-[#c8552e] shrink-0" />
                          )}
                          <span
                            className={
                              p.done ? "line-through text-[#8a7c71]" : "text-[#1f1916] font-medium"
                            }
                          >
                            {p.text}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </article>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

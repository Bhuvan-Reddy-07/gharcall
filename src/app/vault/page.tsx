"use client";

import { useMemo, useState } from "react";
import {
  BookHeart,
  CheckCircle2,
  Circle,
  Download,
  HeartPulse,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useGharCall } from "@/lib/store";
import { INDIAN_LANGUAGES, formatRelativeDays, getLanguage } from "@/lib/languages";
import { downloadStoryKeepsake } from "@/lib/keepsake";
import { computeCareInsights } from "@/lib/stats";
import { StatusBadge } from "@/components/StatusBadge";
import { AudioPlayer } from "@/components/AudioPlayer";

type TabKey = "all" | "promises" | "health" | "stories";

export default function VaultPage() {
  const {
    members,
    memories,
    stories,
    nowMs,
    apiHeaders,
    recordApiCall,
    togglePromise,
    addPromise,
    deleteMemory,
    addStory,
  } = useGharCall();
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");
  const [semanticBusy, setSemanticBusy] = useState(false);
  const [semanticScores, setSemanticScores] = useState<Record<string, number> | null>(null);
  const [semanticLabel, setSemanticLabel] = useState("");

  const handleSemanticSearch = async () => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSemanticScores(null);
      setSemanticLabel("");
      return;
    }
    setSemanticBusy(true);
    try {
      const docs = [
        ...memories.map((mem) => ({
          id: mem.id,
          text: `${mem.summary} ${mem.englishTranslation} ${mem.originalTranscript} ${mem.healthMentions.join(" ")}`,
        })),
        ...stories.map((st) => ({
          id: st.id,
          text: `${st.title} ${st.englishText} ${st.originalText}`,
        })),
      ];
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...apiHeaders },
        body: JSON.stringify({ query: trimmed, docs }),
      });
      const json = (await res.json()) as {
        matches?: Array<{ id: string; score: number }>;
        modelUsed?: string;
        dataSource?: "live" | "sample";
      };
      if (res.ok && Array.isArray(json.matches)) {
        const map: Record<string, number> = {};
        for (const m of json.matches) map[m.id] = m.score;
        setSemanticScores(map);
        setSemanticLabel(json.modelUsed ?? "embeddinggemma-2");
        if (json.dataSource === "live") recordApiCall("tokenFactory");
      }
    } finally {
      setSemanticBusy(false);
    }
  };
  const [newPromiseDrafts, setNewPromiseDrafts] = useState<Record<string, string>>({});
  const [showStoryForm, setShowStoryForm] = useState(false);
  const [storyMemberId, setStoryMemberId] = useState(members[0]?.id ?? "");
  const [storyTitle, setStoryTitle] = useState("");
  const [storyLang, setStoryLang] = useState(members[0]?.language ?? "hi-IN");
  const [storyOriginal, setStoryOriginal] = useState("");
  const [storyEnglish, setStoryEnglish] = useState("");

  const handleAddStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyTitle.trim() || !storyOriginal.trim()) return;
    addStory({
      id: `st-${Date.now()}`,
      memberId: storyMemberId || members[0]?.id || "mem-amma",
      title: storyTitle.trim(),
      language: storyLang,
      originalText: storyOriginal.trim(),
      englishText: storyEnglish.trim() || storyOriginal.trim(),
      createdAt: new Date().toISOString(),
      durationSec: 30,
      dataSource: "live",
    });
    setStoryTitle("");
    setStoryOriginal("");
    setStoryEnglish("");
    setShowStoryForm(false);
  };

  const q = query.trim().toLowerCase();

  const filteredMemories = useMemo(() => {
    const base = memories.filter((mem) => {
      if (tab === "health" && mem.healthMentions.length === 0) return false;
      if (tab === "promises" && mem.promises.length === 0) return false;
      if (semanticScores) return mem.id in semanticScores;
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
    if (semanticScores) {
      return [...base].sort((a, b) => (semanticScores[b.id] ?? 0) - (semanticScores[a.id] ?? 0));
    }
    return base;
  }, [memories, members, tab, q, semanticScores]);

  const filteredStories = useMemo(() => {
    if (semanticScores) {
      return stories
        .filter((s) => s.id in semanticScores)
        .sort((a, b) => (semanticScores[b.id] ?? 0) - (semanticScores[a.id] ?? 0));
    }
    if (!q) return stories;
    return stories.filter((s) =>
      [s.title, s.originalText, s.englishText].join(" ").toLowerCase().includes(q)
    );
  }, [stories, q, semanticScores]);

  const insights = useMemo(
    () =>
      computeCareInsights({
        members,
        memories,
        storiesCount: stories.length,
        nowMs,
      }),
    [members, memories, stories.length, nowMs]
  );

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

        <div className="flex flex-col sm:items-end gap-1.5 w-full sm:w-auto">
          <div className="flex gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="h-4 w-4 text-[#8a7c71] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (semanticScores) {
                    setSemanticScores(null);
                    setSemanticLabel("");
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleSemanticSearch();
                }}
                placeholder="Search across languages..."
                className="w-full rounded-full border border-[#e6dac9] bg-white pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-[#c8552e]"
              />
            </div>
            <button
              type="button"
              disabled={semanticBusy || !query.trim()}
              onClick={() => void handleSemanticSearch()}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold cursor-pointer shrink-0"
              title="Cross-lingual semantic search via embeddinggemma-2"
            >
              {semanticBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-[#c8552e]" />
              )}
              AI Search
            </button>
          </div>
          {semanticLabel ? (
            <span className="text-[10px] text-[#2f6f5e] font-medium">
              Ranked by {semanticLabel} ({Object.keys(semanticScores ?? {}).length} matches)
            </span>
          ) : null}
        </div>
      </div>

      {/* Care Insights Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="paper-card rounded-2xl p-3.5">
          <p className="text-[10px] uppercase tracking-wider text-[#8a7c71] font-semibold">
            Promises Kept
          </p>
          <p className="font-display text-2xl font-semibold text-[#2f6f5e] mt-0.5 tabular-nums">
            {insights.keptPct}%
          </p>
          <p className="text-[11px] text-[#6f6157] tabular-nums">
            {insights.promisesKept} of {insights.promisesTotal} fulfilled
          </p>
        </div>
        <div className="paper-card rounded-2xl p-3.5">
          <p className="text-[10px] uppercase tracking-wider text-[#8a7c71] font-semibold">
            Health Details
          </p>
          <p className="font-display text-2xl font-semibold text-[#c8552e] mt-0.5 tabular-nums">
            {insights.healthCount}
          </p>
          <p className="text-[11px] text-[#6f6157]">Medicines & checkups</p>
        </div>
        <div className="paper-card rounded-2xl p-3.5">
          <p className="text-[10px] uppercase tracking-wider text-[#8a7c71] font-semibold">
            Active Languages
          </p>
          <p className="font-display text-2xl font-semibold text-[#1f1916] mt-0.5 tabular-nums">
            {insights.activeLanguages.length}
          </p>
          <p className="text-[11px] text-[#6f6157]">Across your Call Circle</p>
        </div>
        <div className="paper-card rounded-2xl p-3.5">
          <p className="text-[10px] uppercase tracking-wider text-[#8a7c71] font-semibold">
            Stories Preserved
          </p>
          <p className="font-display text-2xl font-semibold text-[#5b5f97] mt-0.5 tabular-nums">
            {insights.storiesCount}
          </p>
          <p className="text-[11px] text-[#6f6157]">Printable A5 keepsakes</p>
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
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowStoryForm((v) => !v)}
              className="btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {showStoryForm ? "Close Form" : "Preserve New Story"}
            </button>
          </div>

          {showStoryForm ? (
            <form onSubmit={handleAddStory} className="paper-card rounded-3xl p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  value={storyTitle}
                  onChange={(e) => setStoryTitle(e.target.value)}
                  placeholder="Story title"
                  className="rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm"
                />
                <select
                  value={storyMemberId}
                  onChange={(e) => {
                    setStoryMemberId(e.target.value);
                    const m = members.find((x) => x.id === e.target.value);
                    if (m) setStoryLang(m.language);
                  }}
                  className="rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.relation})
                    </option>
                  ))}
                </select>
                <select
                  value={storyLang}
                  onChange={(e) => setStoryLang(e.target.value)}
                  className="rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm"
                >
                  {INDIAN_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label} ({l.nativeLabel})
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                required
                rows={2}
                value={storyOriginal}
                onChange={(e) => setStoryOriginal(e.target.value)}
                placeholder="Original quote in their language..."
                className="w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={storyEnglish}
                onChange={(e) => setStoryEnglish(e.target.value)}
                placeholder="English translation (optional)..."
                className="w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm"
              />
              <div className="flex justify-end">
                <button type="submit" className="btn-primary rounded-full px-5 py-2 text-xs font-semibold cursor-pointer">
                  Save Story
                </button>
              </div>
            </form>
          ) : null}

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

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        downloadStoryKeepsake(st, member, `${lang.label} (${lang.nativeLabel})`)
                      }
                      className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5 text-[#c8552e]" />
                      Save Keepsake Card
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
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
                    <div className="flex items-center gap-2">
                      {semanticScores && mem.id in semanticScores ? (
                        <span className="rounded-full bg-[#e6f0ec] border border-[#bfd7ce] px-2 py-0.5 text-[10px] font-semibold text-[#225547] tabular-nums">
                          {semanticScores[mem.id]}% match
                        </span>
                      ) : null}
                      <StatusBadge source={mem.dataSource} />
                      <button
                        type="button"
                        onClick={() => deleteMemory(mem.id)}
                        className="h-7 w-7 rounded-full flex items-center justify-center text-[#8a7c71] hover:text-[#9b3412] hover:bg-[#fceae4] cursor-pointer"
                        aria-label="Delete memory"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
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
                    <div className="flex gap-2 pt-1">
                      <input
                        value={newPromiseDrafts[mem.id] ?? ""}
                        onChange={(e) =>
                          setNewPromiseDrafts((prev) => ({ ...prev, [mem.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addPromise(mem.id, newPromiseDrafts[mem.id] ?? "");
                            setNewPromiseDrafts((prev) => ({ ...prev, [mem.id]: "" }));
                          }
                        }}
                        placeholder="Add a promise to remember..."
                        className="flex-1 rounded-full border border-[#e6dac9] bg-[#faf6f0] px-3 py-1.5 text-xs focus:outline-none focus:border-[#c8552e]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          addPromise(mem.id, newPromiseDrafts[mem.id] ?? "");
                          setNewPromiseDrafts((prev) => ({ ...prev, [mem.id]: "" }));
                        }}
                        className="btn-secondary rounded-full px-3 py-1.5 text-xs font-medium cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

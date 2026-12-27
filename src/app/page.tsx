"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  ExternalLink,
  HeartHandshake,
  MessageCircle,
  Mic,
  Pencil,
  PhoneCall,
  Plus,
  RefreshCw,
  ScanText,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { useGharCall } from "@/lib/store";
import { daysSince, formatRelativeDays, getLanguage } from "@/lib/languages";
import { StatusBadge } from "@/components/StatusBadge";
import { MemberModal } from "@/components/MemberModal";
import { downloadCallReminderIcs } from "@/lib/ics";
import { buildReasonBars } from "@/lib/prism-ui";
import type { FamilyMember } from "@/lib/types";

const URGENCY_STYLES: Record<string, string> = {
  Urgent: "bg-[#fceae4] text-[#9b3412] border-[#f0c5b6]",
  Today: "bg-[#fbf0dc] text-[#8a5713] border-[#edd4a6]",
  "This Week": "bg-[#f2ebe0] text-[#5f534b] border-[#e2d4c0]",
  Soon: "bg-[#e6f0ec] text-[#225547] border-[#c2dcd3]",
  Relaxed: "bg-[#e6f0ec] text-[#225547] border-[#c2dcd3]",
};

export default function HomePage() {
  const {
    members,
    memories,
    priorities,
    streakDays,
    callsLoggedThisWeek,
    nowMs,
    liveReady,
    addMember,
    updateMember,
    deleteMember,
    markCalledNow,
    togglePromise,
    refreshPriorities,
  } = useGharCall();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [expandedPrismId, setExpandedPrismId] = useState<string | null>(null);
  const [inviteMember, setInviteMember] = useState<FamilyMember | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const getParentUrl = (member: FamilyMember) => {
    const origin =
      typeof window !== "undefined" && window.location.origin
        ? window.location.origin
        : "https://gharcall.vercel.app";
    return `${origin}/parent?name=${encodeURIComponent(member.name)}&lang=${encodeURIComponent(member.language)}`;
  };

  const handleCopyParentUrl = async (member: FamilyMember) => {
    try {
      await navigator.clipboard.writeText(getParentUrl(member));
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2200);
    } catch {
      setCopiedInvite(false);
    }
  };

  const ranked = useMemo(() => {
    return members
      .map((member) => {
        const priority = priorities.find((p) => p.memberId === member.id);
        const latestMemory = memories.find((m) => m.memberId === member.id);
        return {
          member,
          priority,
          latestMemory,
          score: priority?.callTodayProb ?? 0.3,
        };
      })
      .sort((a, b) => b.score - a.score);
  }, [members, priorities, memories]);

  const topPick = ranked[0];

  const openPromises = useMemo(() => {
    return memories.flatMap((mem) => {
      const member = members.find((m) => m.id === mem.memberId);
      return mem.promises
        .filter((p) => !p.done)
        .map((p) => ({ memoryId: mem.id, promise: p, member }));
    });
  }, [memories, members]);

  const handleRefreshPrism = async () => {
    setRefreshing(true);
    setStatusMsg(null);
    const res = await refreshPriorities();
    setRefreshing(false);
    if (!res.ok) {
      setStatusMsg(res.error ?? "Failed to recalculate priorities.");
    } else if (res.source === "live") {
      setStatusMsg("Recalculated using live Sarvam Prism (/v2/systemone).");
    } else {
      setStatusMsg(
        "Refreshed in Sample Preview mode. Add your free Sarvam key for live Prism probabilities."
      );
    }
  };

  return (
    <div className="space-y-8">
      {/* Warm Editorial Hero */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <StatusBadge source={liveReady ? "live" : "sample"} />
            <span className="text-xs text-[#8a7c71] font-medium">
              Resolution 06 · Call Family More
            </span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#1f1916] leading-[1.08]">
            {topPick
              ? `${topPick.member.name} would love to hear from you tonight.`
              : "Never miss a call home."}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#5f534b] leading-relaxed">
            Turn fast regional-language voice notes into lasting family memories, send warm spoken postcards in their mother tongue, and let Sarvam AI remind you who needs your voice most.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            href="/log"
            className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            <Mic className="h-4 w-4" />
            Log Voice Note
          </Link>
          <Link
            href="/postcard"
            className="btn-secondary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
          >
            <Send className="h-4 w-4" />
            Send Postcard
          </Link>
        </div>
      </section>

      {/* Top KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="paper-card rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#8a7c71] font-medium">
            Connection Streak
          </p>
          <p className="font-display text-3xl font-semibold text-[#c8552e] mt-1 tabular-nums">
            {streakDays}d
          </p>
          <p className="text-xs text-[#6f6157] mt-0.5">Consistent check-ins</p>
        </div>

        <div className="paper-card rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#8a7c71] font-medium">
            Calls This Week
          </p>
          <p className="font-display text-3xl font-semibold text-[#1f1916] mt-1 tabular-nums">
            {callsLoggedThisWeek}
          </p>
          <p className="text-xs text-[#6f6157] mt-0.5">Across {members.length} relatives</p>
        </div>

        <div className="paper-card rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#8a7c71] font-medium">
            Open Promises
          </p>
          <p className="font-display text-3xl font-semibold text-[#d98a1f] mt-1 tabular-nums">
            {openPromises.length}
          </p>
          <p className="text-xs text-[#6f6157] mt-0.5">Small things that matter</p>
        </div>

        <div className="paper-card rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#8a7c71] font-medium">
            Sarvam Products
          </p>
          <p className="font-display text-3xl font-semibold text-[#2f6f5e] mt-1 tabular-nums">
            8
          </p>
          <p className="text-xs text-[#6f6157] mt-0.5">Voice, Dictate, Vision & TF</p>
        </div>
      </section>

      {/* Main Split: Priority Queue + Suggested Talking Points */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1f1916]">
                Who to call next
              </h2>
              <p className="text-xs text-[#6f6157]">
                Calibrated urgency probabilities via{" "}
                <span className="font-semibold text-[#1f1916]">Sarvam Prism</span>{" "}
                (<code className="text-[11px] bg-[#f2ebe0] px-1.5 py-0.5 rounded">/v2/systemone</code>)
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void handleRefreshPrism()}
                disabled={refreshing}
                className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
                Score with Prism
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingMember(null);
                  setModalOpen(true);
                }}
                className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </div>

          {statusMsg ? (
            <div className="sand-card rounded-xl px-3.5 py-2 text-xs text-[#5f534b]">
              {statusMsg}
            </div>
          ) : null}

          <div className="space-y-3">
            {ranked.map(({ member, priority, latestMemory }) => {
              const lang = getLanguage(member.language);
              const probPct = Math.round((priority?.callTodayProb ?? 0.3) * 100);
              const overdue =
                nowMs !== null &&
                daysSince(member.lastCalledAt, nowMs) > member.targetCadenceDays;
              const urgencyLabel = priority?.urgencyLabel ?? "This Week";
              const waHref = member.phone
                ? `https://wa.me/${member.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
                    `Hi ${member.name}! Thinking of you — calling soon.`
                  )}`
                : "#";

              return (
                <article
                  key={member.id}
                  className="paper-card rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`h-12 w-12 shrink-0 rounded-full flex items-center justify-center text-white font-display font-semibold text-base ring-2 ring-offset-2 ${
                          overdue ? "ring-[#c8552e]" : "ring-[#2f6f5e]/60"
                        }`}
                        style={{ backgroundColor: member.accentHex }}
                      >
                        {member.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-base text-[#1f1916]">
                            {member.name}
                          </h3>
                          <span className="text-xs text-[#6f6157]">
                            {member.relation} · {member.city}
                          </span>
                          <span className="rounded-full bg-[#f2ebe0] px-2 py-0.5 text-[11px] font-medium text-[#5f534b]">
                            {lang.nativeLabel}
                          </span>
                        </div>
                        <p className="text-xs text-[#6f6157] mt-0.5">
                          Last called {formatRelativeDays(member.lastCalledAt, nowMs)} · Goal: every{" "}
                          {member.targetCadenceDays}d
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          URGENCY_STYLES[urgencyLabel] ?? URGENCY_STYLES["This Week"]
                        }`}
                      >
                        {urgencyLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMember(member);
                          setModalOpen(true);
                        }}
                        aria-label={`Edit ${member.name}`}
                        title={`Edit ${member.name}`}
                        className="h-7 w-7 rounded-full flex items-center justify-center text-[#8a7c71] hover:text-[#1f1916] hover:bg-[#f2ebe0] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Calibrated Prism Probability Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#5f534b] flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-[#d98a1f]" />
                        {priority?.reasonLabel ?? "Time for a warm check-in"}
                      </span>
                      <span className="font-semibold text-[#1f1916] tabular-nums">
                        {probPct}% call today
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#f2ebe0] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${probPct}%`,
                          backgroundColor:
                            probPct >= 80
                              ? "#c8552e"
                              : probPct >= 55
                                ? "#d98a1f"
                                : "#2f6f5e",
                        }}
                      />
                    </div>
                    {(() => {
                      const bars = buildReasonBars(priority?.reasonProbs, 3);
                      if (!bars.length) return null;
                      const isOpen = expandedPrismId === member.id;
                      return (
                        <div className="pt-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedPrismId(isOpen ? null : member.id)
                            }
                            className="text-[11px] font-medium text-[#8a7c71] hover:text-[#1f1916] cursor-pointer"
                          >
                            {isOpen ? "Hide Prism signals ▲" : "Why Prism scored this ▾"}
                          </button>
                          {isOpen ? (
                            <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                              {bars.map((b) => (
                                <div
                                  key={b.key}
                                  className="rounded-xl bg-[#faf6f0] border border-[#ede2d3] px-2.5 py-1.5"
                                >
                                  <div className="flex items-center justify-between text-[10px] text-[#5f534b]">
                                    <span className="truncate">{b.label}</span>
                                    <span className="font-semibold tabular-nums text-[#1f1916]">
                                      {b.pct}%
                                    </span>
                                  </div>
                                  <div className="mt-1 h-1 rounded-full bg-[#e6dac9] overflow-hidden">
                                    <div
                                      className="h-full rounded-full bg-[#d98a1f]"
                                      style={{ width: `${Math.min(100, b.pct)}%` }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      );
                    })()}
                  </div>

                  {latestMemory?.nextCallTopics?.length ? (
                    <p className="text-xs text-[#5f534b] bg-[#faf6f0] rounded-xl px-3 py-2 border border-[#ede2d3]">
                      <span className="font-semibold text-[#1f1916]">Ask about:</span>{" "}
                      {latestMemory.nextCallTopics[0]}
                    </p>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {member.phone ? (
                      <a
                        href={`tel:${member.phone}`}
                        className="btn-primary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
                      >
                        <PhoneCall className="h-3.5 w-3.5" />
                        Call
                      </a>
                    ) : null}
                    {member.phone ? (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#2f6f5e]" />
                        WhatsApp
                      </a>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => markCalledNow(member.id)}
                      className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#2f6f5e]" />
                      I called today
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadCallReminderIcs(member, latestMemory)}
                      className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium cursor-pointer"
                      title="Download recurring calendar reminder with talking points"
                    >
                      <CalendarPlus className="h-3.5 w-3.5 text-[#5b5f97]" />
                      Remind (.ics)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCopiedInvite(false);
                        setInviteMember(member);
                      }}
                      className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium cursor-pointer"
                      title="Share zero-login giant-button voice reply link on WhatsApp"
                    >
                      <Mic className="h-3.5 w-3.5 text-[#c8552e]" />
                      Parent link
                    </button>
                    <Link
                      href={`/postcard?member=${member.id}`}
                      className="ml-auto text-xs font-medium text-[#c8552e] hover:underline inline-flex items-center gap-1"
                    >
                      Voice postcard
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Right Column: Top Call Prep + Open Promises */}
        <div className="lg:col-span-5 space-y-5">
          {topPick?.latestMemory ? (
            <div className="paper-card rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#c8552e]">
                  <HeartHandshake className="h-3.5 w-3.5" />
                  Call Prep · {topPick.member.name}
                </span>
                <StatusBadge source={topPick.latestMemory.dataSource} />
              </div>

              <p className="text-sm text-[#1f1916] leading-relaxed font-medium">
                {topPick.latestMemory.summary}
              </p>

              <div className="space-y-2">
                <p className="text-[11px] uppercase tracking-wider text-[#8a7c71] font-semibold">
                  Warm talking points
                </p>
                <ul className="space-y-1.5">
                  {topPick.latestMemory.nextCallTopics.map((topic, i) => (
                    <li
                      key={i}
                      className="text-xs text-[#5f534b] flex items-start gap-2 bg-[#faf6f0] rounded-xl px-3 py-2"
                    >
                      <span className="text-[#c8552e] font-bold">•</span>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {topPick.latestMemory.dates.length ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {topPick.latestMemory.dates.map((d, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-full bg-[#f8efe1] px-2.5 py-1 text-[11px] font-medium text-[#8a5713]"
                    >
                      <CalendarDays className="h-3 w-3" />
                      {d}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="paper-card rounded-3xl p-5 sm:p-6 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#1f1916]">
                Promises to keep
              </h2>
              <Link
                href="/vault"
                className="text-xs font-medium text-[#c8552e] hover:underline"
              >
                View Vault
              </Link>
            </div>

            {openPromises.length === 0 ? (
              <p className="text-xs text-[#6f6157] py-4 text-center sand-card rounded-2xl">
                Every promise is fulfilled. Your family will feel that care.
              </p>
            ) : (
              <div className="space-y-2">
                {openPromises.slice(0, 5).map(({ memoryId, promise, member }) => (
                  <button
                    key={promise.id}
                    type="button"
                    onClick={() => togglePromise(memoryId, promise.id)}
                    className="w-full text-left flex items-start gap-2.5 rounded-2xl bg-[#faf6f0] hover:bg-[#f2ebe0] transition-colors px-3.5 py-2.5 cursor-pointer"
                  >
                    <Circle className="h-4 w-4 text-[#c8552e] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#1f1916] leading-snug">
                        {promise.text}
                      </p>
                      {member ? (
                        <p className="text-[11px] text-[#8a7c71] mt-0.5">
                          For {member.name} ({member.relation})
                        </p>
                      ) : null}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Feature / Sarvam Stack Gateway Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/log"
          className="paper-card rounded-2xl p-5 hover:border-[#c8552e]/50 transition-colors group"
        >
          <div className="h-10 w-10 rounded-xl bg-[#fceae4] text-[#c8552e] flex items-center justify-center mb-3">
            <Mic className="h-5 w-5" />
          </div>
          <h3 className="font-display text-xl font-semibold text-[#1f1916] group-hover:text-[#c8552e] transition-colors">
            Voice Memory Log
          </h3>
          <p className="text-xs text-[#6f6157] mt-1 leading-relaxed">
            Record or upload Indic / Hinglish voice notes. Saaras v4 transcribes; Sarvam 105B extracts health alerts, promises & talking points.
          </p>
        </Link>

        <Link
          href="/postcard"
          className="paper-card rounded-2xl p-5 hover:border-[#c8552e]/50 transition-colors group"
        >
          <div className="h-10 w-10 rounded-xl bg-[#fbf0dc] text-[#b46d0c] flex items-center justify-center mb-3">
            <Send className="h-5 w-5" />
          </div>
          <h3 className="font-display text-xl font-semibold text-[#1f1916] group-hover:text-[#c8552e] transition-colors">
            Voice Postcard Studio
          </h3>
          <p className="text-xs text-[#6f6157] mt-1 leading-relaxed">
            Compare warm Mayura v1 vs formal translation side-by-side, synthesize expressive Bulbul v4 Flash WAVs, and share on WhatsApp.
          </p>
        </Link>

        <Link
          href="/scan"
          className="paper-card rounded-2xl p-5 hover:border-[#c8552e]/50 transition-colors group"
        >
          <div className="h-10 w-10 rounded-xl bg-[#e6f0ec] text-[#2f6f5e] flex items-center justify-center mb-3">
            <ScanText className="h-5 w-5" />
          </div>
          <h3 className="font-display text-xl font-semibold text-[#1f1916] group-hover:text-[#c8552e] transition-colors">
            Scan Handwritten Notes
          </h3>
          <p className="text-xs text-[#6f6157] mt-1 leading-relaxed">
            Upload prescriptions, grocery slips, or invites. Sarvam Vision reads regional text and Bulbul reads the digest aloud in their language.
          </p>
        </Link>
      </section>

      <MemberModal
        key={editingMember?.id ?? "new-member"}
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingMember(null);
        }}
        onSave={addMember}
        editingMember={editingMember}
        onUpdate={updateMember}
        onDelete={deleteMember}
      />

      {inviteMember ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-md paper-card rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[#c8552e]">
                  Zero-Login Elder Mode
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#1f1916] mt-0.5">
                  Send Parent Link to {inviteMember.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setInviteMember(null)}
                className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-[#f2ebe0] cursor-pointer"
                aria-label="Close invite modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-[#5f534b] leading-relaxed">
              Opens a giant 1-button <strong>Tap &amp; Speak</strong> screen in{" "}
              <strong>{getLanguage(inviteMember.language).label}</strong> (
              {getLanguage(inviteMember.language).nativeLabel}) — no app install or login.{" "}
              {inviteMember.name} hears a warm greeting, speaks for up to 30s, and taps once to send the transcript &amp; summary right back to you on WhatsApp (zero cloud DB).
            </p>

            <div className="rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-[11px] text-[#5f534b] break-all font-mono">
              {getParentUrl(inviteMember)}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void handleCopyParentUrl(inviteMember)}
                className="btn-secondary inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold cursor-pointer"
              >
                {copiedInvite ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#2f6f5e]" />
                    Copied link!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Parent Link
                  </>
                )}
              </button>
              <a
                href={`https://wa.me/${inviteMember.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
                  `Hi ${inviteMember.name}! Tap this link anytime to send me a quick voice note in ${getLanguage(inviteMember.language).label} (no login needed): ${getParentUrl(inviteMember)}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Send on WhatsApp
              </a>
            </div>

            <Link
              href={`/parent?name=${encodeURIComponent(inviteMember.name)}&lang=${encodeURIComponent(inviteMember.language)}`}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-[#5f534b] hover:text-[#c8552e]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Preview what {inviteMember.name} sees
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}

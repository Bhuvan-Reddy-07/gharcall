"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  BookHeart,
  Download,
  Home,
  KeyRound,
  Mic,
  RotateCcw,
  ScanText,
  Send,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { useGharCall } from "@/lib/store";
import { StatusBadge } from "./StatusBadge";

const NAV_ITEMS = [
  { href: "/", label: "Call Circle", icon: Home },
  { href: "/log", label: "Voice Log", icon: Mic },
  { href: "/postcard", label: "Voice Postcard", icon: Send },
  { href: "/scan", label: "Scan Note", icon: ScanText },
  { href: "/vault", label: "Family Vault", icon: BookHeart },
];

const MODEL_META = [
  { key: "saaras", name: "Saaras v4", role: "Multilingual & code-mix STT" },
  { key: "dictate", name: "Dictate v1", role: "Clean medical & family dictation" },
  { key: "sarvam105b", name: "Sarvam 105B", role: "Family memory extraction" },
  { key: "tokenFactory", name: "Token Factory", role: "Gemma 4 / Qwen 3.8 / GLM 5.3 / Embed" },
  { key: "prism", name: "Sarvam Prism", role: "Call urgency probability" },
  { key: "mayura", name: "Mayura v1 + Translate", role: "Colloquial & formal Indic" },
  { key: "bulbul", name: "Bulbul v4 Flash", role: "Expressive voice postcards" },
  { key: "vision", name: "Sarvam Vision", role: "Handwritten note OCR" },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const {
    liveReady,
    hasServerKey,
    sessionApiKey,
    setSessionApiKey,
    refreshApiStatus,
    apiCalls,
    exportJson,
    importJson,
    resetDemoData,
    streakDays,
  } = useGharCall();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draftKey, setDraftKey] = useState("");
  const [savedNotice, setSavedNotice] = useState("");
  const [backupNotice, setBackupNotice] = useState("");

  const handleSaveKey = async () => {
    setSessionApiKey(draftKey);
    await refreshApiStatus(draftKey);
    setSavedNotice(
      draftKey.trim()
        ? "Key held in RAM for this tab only (never stored on disk or localStorage)."
        : "Session key cleared."
    );
    setTimeout(() => setSavedNotice(""), 3500);
  };

  const handleExport = () => {
    const blob = new Blob([exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gharcall-family-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (pathname === "/parent") {
    return <main className="min-h-screen">{children}</main>;
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[#e6dac9] bg-[#fdfaf5]/90 backdrop-blur-sm px-5 py-6 justify-between sticky top-0 h-screen">
        <div>
          <Link href="/" className="flex items-center gap-3 mb-8 group">
            <div className="h-10 w-10 rounded-2xl bg-[#c8552e] text-white flex items-center justify-center shadow-sm font-display text-lg font-bold">
              ग
            </div>
            <div>
              <span className="font-display text-2xl font-semibold tracking-tight text-[#1f1916] block leading-none">
                GharCall
              </span>
              <span className="text-[11px] text-[#8a7c71] tracking-wide">
                Never miss a call home
              </span>
            </div>
          </Link>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#1f1916] text-[#faf6f0] shadow-sm"
                      : "text-[#5f534b] hover:bg-[#f2ebe0] hover:text-[#1f1916]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 sand-card rounded-2xl p-4">
            <p className="text-[11px] uppercase tracking-wider text-[#8a7c71] font-medium">
              Connection Streak
            </p>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="font-display text-3xl font-semibold text-[#c8552e] tabular-nums">
                {streakDays}
              </span>
              <span className="text-xs text-[#5f534b]">days calling home</span>
            </div>
            <p className="text-[11px] text-[#6f6157] mt-1.5 leading-relaxed">
              Log a voice recap or send a postcard to keep your family circle warm.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="w-full sand-card rounded-2xl p-3 text-left hover:border-[#c8552e]/50 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1.5">
              <StatusBadge source={liveReady ? "live" : "sample"} />
              <KeyRound className="h-3.5 w-3.5 text-[#8a7c71]" />
            </div>
            <p className="text-[11px] text-[#5f534b] tabular-nums">
              8 Sarvam products wired · {apiCalls.total} calls this session
            </p>
          </button>
          <p className="text-[10px] text-[#8a7c71] text-center">
            <a
              href="https://github.com/Bhuvan-Reddy-07/gharcall"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#c8552e] underline-offset-2 hover:underline"
            >
              Open-source on GitHub
            </a>{" "}
            · Call Family More
          </p>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-[#e6dac9] bg-[#faf6f0]/95 backdrop-blur-sm px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-[#c8552e] text-white flex items-center justify-center font-display text-sm font-bold">
            ग
          </div>
          <span className="font-display text-xl font-semibold text-[#1f1916]">
            GharCall
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="cursor-pointer"
        >
          <StatusBadge source={liveReady ? "live" : "sample"} />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-4 sm:px-8 lg:px-10 py-6 pb-24 lg:py-8 lg:pb-10 max-w-6xl w-full mx-auto">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[#e6dac9] bg-[#fdfaf5]/95 backdrop-blur-sm grid grid-cols-5 px-2 py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 py-1 rounded-xl text-[10px] font-medium ${
                active ? "text-[#c8552e]" : "text-[#6f6157]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="truncate max-w-full">{item.label.split(" ")[0]}</span>
            </Link>
          );
        })}
      </nav>

      {/* API Status, Credit Saver & Privacy Drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[2px]">
          <div className="w-full max-w-md bg-[#faf6f0] h-full overflow-y-auto p-6 border-l border-[#e6dac9] shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1f1916]">
                  Sarvam Stack & Privacy
                </h2>
                <p className="text-xs text-[#6f6157]">
                  ₹0 forever — free hackathon credits + browser-only data
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="h-9 w-9 rounded-full flex items-center justify-center hover:bg-[#f2ebe0] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="paper-card rounded-2xl p-4 mb-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#5f534b]">
                  Connection Status
                </span>
                <StatusBadge source={liveReady ? "live" : "sample"} />
              </div>
              <p className="text-xs text-[#6f6157] leading-relaxed">
                {hasServerKey
                  ? "Server SARVAM_API_KEY is active. Every action calls live Sarvam AI models securely via Next.js server routes."
                  : sessionApiKey
                    ? "Using your session-only API key held purely in RAM for this browser tab. Refreshing clears it."
                    : "Running in transparent Sample Preview mode. Paste your free key from indus.sarvam.ai below (1,000 free hackathon credits) to activate live Indic AI."}
              </p>

              <div className="space-y-2 pt-1">
                <label className="block text-xs font-medium text-[#5f534b]">
                  Session-only Sarvam API Key (optional)
                  <input
                    type="password"
                    value={draftKey}
                    onChange={(e) => setDraftKey(e.target.value)}
                    placeholder="sk_... (never saved to localStorage)"
                    className="mt-1 w-full rounded-xl border border-[#e6dac9] bg-[#faf6f0] px-3 py-2 text-sm focus:outline-none focus:border-[#c8552e]"
                  />
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSaveKey()}
                    className="btn-primary rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    Activate Live Key
                  </button>
                  {sessionApiKey ? (
                    <button
                      type="button"
                      onClick={() => {
                        setDraftKey("");
                        setSessionApiKey("");
                        void refreshApiStatus("");
                        setSavedNotice("Session key cleared.");
                      }}
                      className="btn-secondary rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer"
                    >
                      Clear
                    </button>
                  ) : null}
                </div>
                {savedNotice ? (
                  <p className="text-[11px] text-[#2f6f5e] flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {savedNotice}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="paper-card rounded-2xl p-4 mb-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#5f534b]">
                  8 Integrated Sarvam Products
                </span>
                <span className="text-[11px] text-[#8a7c71] tabular-nums">
                  {apiCalls.total} live calls
                </span>
              </div>
              <div className="space-y-2.5">
                {MODEL_META.map((m) => (
                  <div
                    key={m.key}
                    className="flex items-center justify-between text-xs border-b border-[#f2ebe0] pb-2 last:border-b-0 last:pb-0"
                  >
                    <div>
                      <p className="font-semibold text-[#1f1916]">{m.name}</p>
                      <p className="text-[11px] text-[#6f6157]">{m.role}</p>
                    </div>
                    <span className="rounded-full bg-[#f2ebe0] px-2 py-0.5 text-[11px] font-medium tabular-nums text-[#5f534b]">
                      {apiCalls.byModel[m.key]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="sand-card rounded-2xl p-4 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#5f534b]">
                Your Data, Your Device
              </p>
              <p className="text-[11px] text-[#6f6157] leading-relaxed">
                Family contacts, call memories, and promises live locally in your browser — no external database, zero tracking, zero fees.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleExport}
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export JSON
                </button>
                <label className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  Import JSON
                  <input
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      file.text().then((txt) => {
                        const res = importJson(txt);
                        setBackupNotice(
                          res.ok
                            ? "Backup restored cleanly to this device."
                            : res.error ?? "Could not import backup."
                        );
                        setTimeout(() => setBackupNotice(""), 4000);
                      });
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    resetDemoData();
                    setBackupNotice("Sample data restored.");
                    setTimeout(() => setBackupNotice(""), 4000);
                  }}
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Demo
                </button>
              </div>
              {backupNotice ? (
                <p className="text-[11px] font-medium text-[#2f6f5e] pt-1">
                  {backupNotice}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

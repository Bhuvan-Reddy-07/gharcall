"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  SAMPLE_MEMORIES,
  SAMPLE_MEMBERS,
  SAMPLE_POSTCARDS,
  SAMPLE_PRIORITIES,
  SAMPLE_SCANS,
  SAMPLE_STORIES,
} from "./demo-data";
import { sampleComputePriority } from "./fallback-logic";
import { parseGharCallBackup } from "./backup";
import type {
  ApiCallLog,
  ApiModelKey,
  FamilyMember,
  FamilyStory,
  MemoryCard,
  PrismPriority,
  SavedPostcard,
  ScannedNote,
} from "./types";

const STORAGE_KEY = "gharcall_state_v1";

interface PersistedState {
  members: FamilyMember[];
  memories: MemoryCard[];
  stories: FamilyStory[];
  postcards: SavedPostcard[];
  scans: ScannedNote[];
  priorities: PrismPriority[];
  streakDays: number;
  callsLoggedThisWeek: number;
}

interface GharCallContextValue extends PersistedState {
  hydrated: boolean;
  nowMs: number | null;
  liveReady: boolean;
  hasServerKey: boolean;
  sessionApiKey: string;
  setSessionApiKey: (key: string) => void;
  apiHeaders: Record<string, string>;
  apiCalls: ApiCallLog;
  recordApiCall: (model: ApiModelKey) => void;
  refreshApiStatus: (overrideKey?: string) => Promise<void>;
  addMember: (member: Omit<FamilyMember, "id" | "initials">) => void;
  updateMember: (member: FamilyMember) => void;
  deleteMember: (memberId: string) => void;
  markCalledNow: (memberId: string) => void;
  addMemory: (memory: MemoryCard) => void;
  deleteMemory: (memoryId: string) => void;
  addPromise: (memoryId: string, text: string) => void;
  togglePromise: (memoryId: string, promiseId: string) => void;
  addStory: (story: FamilyStory) => void;
  addPostcard: (postcard: SavedPostcard) => void;
  addScan: (scan: ScannedNote) => void;
  setPriorities: (priorities: PrismPriority[]) => void;
  refreshPriorities: () => Promise<{ ok: boolean; source: "live" | "sample"; error?: string }>;
  exportJson: () => string;
  importJson: (raw: string) => { ok: boolean; error?: string };
  resetDemoData: () => void;
}

const DEFAULT_PERSISTED: PersistedState = {
  members: SAMPLE_MEMBERS,
  memories: SAMPLE_MEMORIES,
  stories: SAMPLE_STORIES,
  postcards: SAMPLE_POSTCARDS,
  scans: SAMPLE_SCANS,
  priorities: SAMPLE_PRIORITIES,
  streakDays: 4,
  callsLoggedThisWeek: 5,
};

const EMPTY_API_LOG: ApiCallLog = {
  total: 0,
  byModel: {
    saaras: 0,
    dictate: 0,
    sarvam105b: 0,
    tokenFactory: 0,
    prism: 0,
    mayura: 0,
    bulbul: 0,
    vision: 0,
  },
};

const GharCallContext = createContext<GharCallContextValue | null>(null);

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function GharCallProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(DEFAULT_PERSISTED);
  const [hydrated, setHydrated] = useState(false);
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [hasServerKey, setHasServerKey] = useState(false);
  // Session-only API key held strictly in React memory (never persisted to storage)
  const [sessionApiKey, setSessionApiKeyState] = useState("");
  const [apiCalls, setApiCalls] = useState<ApiCallLog>(EMPTY_API_LOG);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          if (Array.isArray(parsed.members) && parsed.members.length > 0) {
            setState({
              members: parsed.members,
              memories: Array.isArray(parsed.memories) ? parsed.memories : SAMPLE_MEMORIES,
              stories: Array.isArray(parsed.stories) ? parsed.stories : SAMPLE_STORIES,
              postcards: Array.isArray(parsed.postcards) ? parsed.postcards : SAMPLE_POSTCARDS,
              scans: Array.isArray(parsed.scans) ? parsed.scans : SAMPLE_SCANS,
              priorities: Array.isArray(parsed.priorities)
                ? parsed.priorities
                : SAMPLE_PRIORITIES,
              streakDays:
                typeof parsed.streakDays === "number" ? parsed.streakDays : 4,
              callsLoggedThisWeek:
                typeof parsed.callsLoggedThisWeek === "number"
                  ? parsed.callsLoggedThisWeek
                  : 5,
            });
          }
        }
      } catch {
        // Ignore corrupt localStorage and continue with defaults
      } finally {
        setNowMs(Date.now());
        setHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      // Strip large inline base64 audio from localStorage to stay comfortably within quota
      const lite: PersistedState = {
        ...state,
        postcards: state.postcards.map(({ audioBase64: _drop, ...rest }) => {
          void _drop;
          return rest;
        }),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lite));
    } catch {
      // Quota safeguard
    }
  }, [state, hydrated]);

  const refreshApiStatus = useCallback(async (overrideKey?: string) => {
    const keyToSend = overrideKey ?? sessionApiKey;
    try {
      const headers: Record<string, string> = {};
      if (keyToSend.trim()) {
        headers["x-sarvam-session-key"] = keyToSend.trim();
      }
      const res = await fetch("/api/status", { headers, cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as { hasServerKey?: boolean };
        setHasServerKey(Boolean(json.hasServerKey));
      }
    } catch {
      // Offline status check silently ignored
    }
  }, [sessionApiKey]);

  useEffect(() => {
    let cancelled = false;
    const headers: Record<string, string> = {};
    if (sessionApiKey.trim()) {
      headers["x-sarvam-session-key"] = sessionApiKey.trim();
    }
    fetch("/api/status", { headers, cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { hasServerKey?: boolean } | null) => {
        if (!cancelled && json) {
          setHasServerKey(Boolean(json.hasServerKey));
        }
      })
      .catch(() => {
        // Offline status check silently ignored
      });
    return () => {
      cancelled = true;
    };
  }, [sessionApiKey]);

  const setSessionApiKey = useCallback((key: string) => {
    setSessionApiKeyState(key.trim());
  }, []);

  const apiHeaders = useMemo<Record<string, string>>(() => {
    const headers: Record<string, string> = {};
    if (sessionApiKey) {
      headers["x-sarvam-session-key"] = sessionApiKey;
    }
    return headers;
  }, [sessionApiKey]);

  const liveReady = hasServerKey || sessionApiKey.length >= 10;

  const recordApiCall = useCallback((model: ApiModelKey) => {
    setApiCalls((prev) => ({
      total: prev.total + 1,
      byModel: {
        ...prev.byModel,
        [model]: prev.byModel[model] + 1,
      },
    }));
  }, []);

  const addMember = useCallback((input: Omit<FamilyMember, "id" | "initials">) => {
    const created: FamilyMember = {
      ...input,
      id: `mem-${Date.now()}`,
      initials: makeInitials(input.name),
    };
    setState((prev) => ({
      ...prev,
      members: [...prev.members, created],
      priorities: [
        ...prev.priorities,
        sampleComputePriority(created, prev.memories),
      ],
    }));
  }, []);

  const updateMember = useCallback((member: FamilyMember) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === member.id ? { ...member, initials: makeInitials(member.name) } : m
      ),
    }));
  }, []);

  const deleteMember = useCallback((memberId: string) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== memberId),
      priorities: prev.priorities.filter((p) => p.memberId !== memberId),
    }));
  }, []);

  const markCalledNow = useCallback((memberId: string) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const updatedMembers = prev.members.map((m) =>
        m.id === memberId ? { ...m, lastCalledAt: nowIso } : m
      );
      const updatedPriorities = updatedMembers.map((m) =>
        sampleComputePriority(m, prev.memories)
      );
      return {
        ...prev,
        members: updatedMembers,
        priorities: updatedPriorities,
        callsLoggedThisWeek: prev.callsLoggedThisWeek + 1,
        streakDays: Math.max(prev.streakDays, 1),
      };
    });
  }, []);

  const addMemory = useCallback((memory: MemoryCard) => {
    setState((prev) => {
      const updatedMembers = prev.members.map((m) =>
        m.id === memory.memberId ? { ...m, lastCalledAt: memory.createdAt } : m
      );
      const updatedMemories = [memory, ...prev.memories];
      return {
        ...prev,
        members: updatedMembers,
        memories: updatedMemories,
        callsLoggedThisWeek: prev.callsLoggedThisWeek + 1,
      };
    });
  }, []);

  const deleteMemory = useCallback((memoryId: string) => {
    setState((prev) => ({
      ...prev,
      memories: prev.memories.filter((m) => m.id !== memoryId),
    }));
  }, []);

  const addPromise = useCallback((memoryId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      memories: prev.memories.map((mem) =>
        mem.id === memoryId
          ? {
              ...mem,
              promises: [
                ...mem.promises,
                { id: `p-${Date.now()}`, text: clean, done: false },
              ],
            }
          : mem
      ),
    }));
  }, []);

  const togglePromise = useCallback((memoryId: string, promiseId: string) => {
    setState((prev) => ({
      ...prev,
      memories: prev.memories.map((mem) =>
        mem.id === memoryId
          ? {
              ...mem,
              promises: mem.promises.map((p) =>
                p.id === promiseId ? { ...p, done: !p.done } : p
              ),
            }
          : mem
      ),
    }));
  }, []);

  const addStory = useCallback((story: FamilyStory) => {
    setState((prev) => ({ ...prev, stories: [story, ...prev.stories] }));
  }, []);

  const addPostcard = useCallback((postcard: SavedPostcard) => {
    setState((prev) => ({ ...prev, postcards: [postcard, ...prev.postcards] }));
  }, []);

  const addScan = useCallback((scan: ScannedNote) => {
    setState((prev) => ({ ...prev, scans: [scan, ...prev.scans] }));
  }, []);

  const setPriorities = useCallback((priorities: PrismPriority[]) => {
    setState((prev) => ({ ...prev, priorities }));
  }, []);

  const refreshPriorities = useCallback(async () => {
    try {
      const res = await fetch("/api/prioritize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...apiHeaders,
        },
        body: JSON.stringify({
          members: state.members,
          memories: state.memories,
        }),
      });

      const json = (await res.json()) as {
        priorities?: PrismPriority[];
        dataSource?: "live" | "sample";
        error?: string;
      };

      if (!res.ok || !Array.isArray(json.priorities)) {
        return {
          ok: false,
          source: "sample" as const,
          error: json.error ?? "Could not refresh priorities.",
        };
      }

      setState((prev) => ({ ...prev, priorities: json.priorities! }));
      if (json.dataSource === "live") {
        recordApiCall("prism");
      }
      return { ok: true, source: json.dataSource ?? "sample" };
    } catch (err) {
      return {
        ok: false,
        source: "sample" as const,
        error: err instanceof Error ? err.message : "Network error",
      };
    }
  }, [apiHeaders, state.members, state.memories, recordApiCall]);

  const exportJson = useCallback(() => {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: "GharCall",
        ...state,
      },
      null,
      2
    );
  }, [state]);

  const importJson = useCallback((raw: string) => {
    const parsed = parseGharCallBackup(raw);
    if (!parsed.ok) return { ok: false, error: parsed.error };
    setState({
      members: parsed.data.members as unknown as FamilyMember[],
      memories: parsed.data.memories as unknown as MemoryCard[],
      stories: parsed.data.stories as unknown as FamilyStory[],
      postcards: parsed.data.postcards as unknown as SavedPostcard[],
      scans: parsed.data.scans as unknown as ScannedNote[],
      priorities: parsed.data.priorities as unknown as PrismPriority[],
      streakDays: parsed.data.streakDays,
      callsLoggedThisWeek: parsed.data.callsLoggedThisWeek,
    });
    return { ok: true };
  }, []);

  const resetDemoData = useCallback(() => {
    setState(DEFAULT_PERSISTED);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const value: GharCallContextValue = {
    ...state,
    hydrated,
    nowMs,
    liveReady,
    hasServerKey,
    sessionApiKey,
    setSessionApiKey,
    apiHeaders,
    apiCalls,
    recordApiCall,
    refreshApiStatus,
    addMember,
    updateMember,
    deleteMember,
    markCalledNow,
    addMemory,
    deleteMemory,
    addPromise,
    togglePromise,
    addStory,
    addPostcard,
    addScan,
    setPriorities,
    refreshPriorities,
    exportJson,
    importJson,
    resetDemoData,
  };

  return (
    <GharCallContext.Provider value={value}>{children}</GharCallContext.Provider>
  );
}

export function useGharCall() {
  const ctx = useContext(GharCallContext);
  if (!ctx) {
    throw new Error("useGharCall must be used inside GharCallProvider");
  }
  return ctx;
}

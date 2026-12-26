export interface MinimalPromise {
  done: boolean;
}

export interface MinimalMemory {
  language: string;
  healthMentions: string[];
  promises: MinimalPromise[];
}

export interface MinimalMember {
  language: string;
  lastCalledAt: string;
  targetCadenceDays: number;
}

export interface CareInsights {
  promisesKept: number;
  promisesTotal: number;
  keptPct: number;
  healthCount: number;
  activeLanguages: string[];
  overdueCount: number;
  storiesCount: number;
}

export function computeCareInsights(params: {
  members: MinimalMember[];
  memories: MinimalMemory[];
  storiesCount: number;
  nowMs?: number | null;
}): CareInsights {
  const { members, memories, storiesCount, nowMs } = params;
  let promisesTotal = 0;
  let promisesKept = 0;
  let healthCount = 0;
  const langSet = new Set<string>();

  for (const m of members) {
    if (m.language) langSet.add(m.language);
  }
  for (const mem of memories) {
    if (mem.language) langSet.add(mem.language);
    healthCount += mem.healthMentions.length;
    for (const p of mem.promises) {
      promisesTotal += 1;
      if (p.done) promisesKept += 1;
    }
  }

  let overdueCount = 0;
  if (typeof nowMs === "number") {
    for (const m of members) {
      const diffDays = Math.max(
        0,
        Math.floor((nowMs - new Date(m.lastCalledAt).getTime()) / (1000 * 60 * 60 * 24))
      );
      if (diffDays > m.targetCadenceDays) overdueCount += 1;
    }
  }

  const keptPct = promisesTotal
    ? Math.round((promisesKept / promisesTotal) * 100)
    : 100;

  return {
    promisesKept,
    promisesTotal,
    keptPct,
    healthCount,
    activeLanguages: Array.from(langSet),
    overdueCount,
    storiesCount,
  };
}

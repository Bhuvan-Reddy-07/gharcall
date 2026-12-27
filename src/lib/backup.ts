export interface ValidatedBackup {
  members: Array<Record<string, unknown>>;
  memories: Array<Record<string, unknown>>;
  stories: Array<Record<string, unknown>>;
  postcards: Array<Record<string, unknown>>;
  scans: Array<Record<string, unknown>>;
  priorities: Array<Record<string, unknown>>;
  streakDays: number;
  callsLoggedThisWeek: number;
}

export function parseGharCallBackup(raw: string):
  | { ok: true; data: ValidatedBackup }
  | { ok: false; error: string } {
  if (!raw || !raw.trim()) {
    return { ok: false, error: "Backup file is empty." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "File is not valid JSON." };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, error: "Backup format must be a JSON object." };
  }

  const obj = parsed as Record<string, unknown>;
  if (!Array.isArray(obj.members) || obj.members.length === 0) {
    return { ok: false, error: "Backup must include at least one family member." };
  }

  const validMembers = obj.members.filter(
    (m): m is Record<string, unknown> =>
      Boolean(
        m &&
          typeof m === "object" &&
          typeof (m as Record<string, unknown>).id === "string" &&
          typeof (m as Record<string, unknown>).name === "string"
      )
  );

  if (validMembers.length === 0) {
    return { ok: false, error: "No valid family member records found." };
  }

  const cleanArr = (val: unknown): Array<Record<string, unknown>> =>
    Array.isArray(val)
      ? val.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === "object"))
      : [];

  return {
    ok: true,
    data: {
      members: validMembers,
      memories: cleanArr(obj.memories),
      stories: cleanArr(obj.stories),
      postcards: cleanArr(obj.postcards),
      scans: cleanArr(obj.scans),
      priorities: cleanArr(obj.priorities),
      streakDays:
        typeof obj.streakDays === "number" && Number.isFinite(obj.streakDays)
          ? Math.max(0, Math.round(obj.streakDays))
          : 1,
      callsLoggedThisWeek:
        typeof obj.callsLoggedThisWeek === "number" &&
        Number.isFinite(obj.callsLoggedThisWeek)
          ? Math.max(0, Math.round(obj.callsLoggedThisWeek))
          : 0,
    },
  };
}

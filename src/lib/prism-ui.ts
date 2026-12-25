const REASON_DISPLAY: Record<string, string> = {
  health: "Health follow-up",
  promise: "Open promise",
  overdue: "Past call rhythm",
  missing_you: "Missing you",
  checkin: "Warm check-in",
};

export interface ReasonBar {
  key: string;
  label: string;
  pct: number;
}

/**
 * Normalizes and sorts Sarvam Prism reason probabilities into top display bars.
 */
export function buildReasonBars(
  reasonProbs: Record<string, number> | undefined,
  maxItems = 3
): ReasonBar[] {
  if (!reasonProbs) return [];
  const entries = Object.entries(reasonProbs)
    .filter(([, v]) => typeof v === "number" && Number.isFinite(v) && v >= 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, Math.max(1, maxItems));

  const sum = entries.reduce((acc, [, v]) => acc + v, 0);
  if (sum <= 0) return [];

  return entries.map(([key, v]) => ({
    key,
    label: REASON_DISPLAY[key] ?? key.replace(/_/g, " "),
    pct: Math.round((v / Math.max(1, sum)) * 100),
  }));
}

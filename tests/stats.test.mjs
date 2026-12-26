import assert from "node:assert/strict";
import test from "node:test";
import { computeCareInsights } from "../src/lib/stats.ts";

test("computeCareInsights tallies promises, health mentions, languages, and overdue relatives", () => {
  const now = Date.parse("2026-12-27T00:00:00.000Z");
  const insights = computeCareInsights({
    members: [
      { language: "te-IN", lastCalledAt: "2026-12-20T00:00:00.000Z", targetCadenceDays: 3 },
      { language: "hi-IN", lastCalledAt: "2026-12-26T00:00:00.000Z", targetCadenceDays: 3 },
    ],
    memories: [
      {
        language: "te-IN",
        healthMentions: ["BP tablets"],
        promises: [{ done: true }, { done: false }],
      },
      {
        language: "ta-IN",
        healthMentions: ["Knee checkup", "Refill"],
        promises: [{ done: true }],
      },
    ],
    storiesCount: 4,
    nowMs: now,
  });

  assert.equal(insights.promisesKept, 2);
  assert.equal(insights.promisesTotal, 3);
  assert.equal(insights.keptPct, 67);
  assert.equal(insights.healthCount, 3);
  assert.equal(insights.overdueCount, 1);
  assert.equal(insights.storiesCount, 4);
  assert.deepEqual(insights.activeLanguages.sort(), ["hi-IN", "ta-IN", "te-IN"]);
});

test("computeCareInsights handles empty state cleanly", () => {
  const insights = computeCareInsights({ members: [], memories: [], storiesCount: 0, nowMs: null });
  assert.equal(insights.keptPct, 100);
  assert.equal(insights.overdueCount, 0);
  assert.deepEqual(insights.activeLanguages, []);
});

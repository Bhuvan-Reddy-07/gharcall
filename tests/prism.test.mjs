import assert from "node:assert/strict";
import test from "node:test";
import { buildReasonBars } from "../src/lib/prism-ui.ts";

test("buildReasonBars sorts descending, maps labels, and caps count", () => {
  const bars = buildReasonBars(
    { checkin: 0.08, health: 0.62, overdue: 0.24, promise: 0.06 },
    3
  );
  assert.equal(bars.length, 3);
  assert.equal(bars[0].key, "health");
  assert.equal(bars[0].label, "Health follow-up");
  assert.equal(bars[0].pct, 62);
  assert.equal(bars[1].key, "overdue");
  assert.equal(bars[2].key, "checkin");
});

test("buildReasonBars safely handles empty or invalid probabilities", () => {
  assert.deepEqual(buildReasonBars(undefined), []);
  assert.deepEqual(buildReasonBars({ health: -1, overdue: Number.NaN }), []);
});

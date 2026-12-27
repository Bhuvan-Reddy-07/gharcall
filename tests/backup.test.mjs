import assert from "node:assert/strict";
import test from "node:test";
import { parseGharCallBackup } from "../src/lib/backup.ts";

test("parseGharCallBackup accepts valid GharCall backup and sanitizes optional fields", () => {
  const res = parseGharCallBackup(
    JSON.stringify({
      app: "GharCall",
      members: [{ id: "m1", name: "Amma" }, { bad: true }],
      memories: [{ id: "mem1" }],
      streakDays: 5.2,
      callsLoggedThisWeek: -3,
    })
  );
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.data.members.length, 1);
    assert.equal(res.data.memories.length, 1);
    assert.deepEqual(res.data.stories, []);
    assert.equal(res.data.streakDays, 5);
    assert.equal(res.data.callsLoggedThisWeek, 0);
  }
});

test("parseGharCallBackup rejects invalid JSON and missing members", () => {
  assert.equal(parseGharCallBackup("").ok, false);
  assert.equal(parseGharCallBackup("{oops").ok, false);
  assert.equal(parseGharCallBackup("[]").ok, false);
  assert.equal(parseGharCallBackup(JSON.stringify({ members: [] })).ok, false);
  assert.equal(parseGharCallBackup(JSON.stringify({ members: [{ x: 1 }] })).ok, false);
});

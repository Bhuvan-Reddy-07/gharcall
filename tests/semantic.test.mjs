import assert from "node:assert/strict";
import test from "node:test";
import { cosineSimilarity, rankBySimilarity } from "../src/lib/semantic.ts";

test("cosineSimilarity handles identical, orthogonal, and mismatched vectors", () => {
  assert.equal(cosineSimilarity([1, 2, 3], [1, 2, 3]), 1);
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
  assert.equal(cosineSimilarity([1, 2], [1]), 0);
  assert.equal(cosineSimilarity([], []), 0);
});

test("rankBySimilarity ranks highest cosine match first and filters below threshold", () => {
  const matches = rankBySimilarity(
    [1, 0, 0],
    [
      { id: "unrelated", embedding: [0, 1, 0] },
      { id: "close", embedding: [0.9, 0.435, 0] },
      { id: "exact", embedding: [1, 0, 0] },
    ],
    25
  );
  assert.equal(matches.length, 2);
  assert.equal(matches[0].id, "exact");
  assert.equal(matches[0].score, 100);
  assert.equal(matches[1].id, "close");
  assert.ok(matches[1].score >= 85);
});

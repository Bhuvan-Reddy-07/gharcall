import assert from "node:assert/strict";
import test from "node:test";
import {
  buildDictateStyleRules,
  buildDictateVocabulary,
  parseVocabList,
} from "../src/lib/dictate.ts";

test("parseVocabList trims, deduplicates case-insensitively, and enforces cap", () => {
  const list = parseVocabList("Telmisartan, crocin; TELMISARTAN\nDr. Rao, , Amma", 4);
  assert.deepEqual(
    list.map((x) => x.word),
    ["Telmisartan", "crocin", "Dr. Rao", "Amma"]
  );
});

test("buildDictateVocabulary prioritizes member name + custom words + default meds", () => {
  const vocab = buildDictateVocabulary("Nani", "Dolo 650, Nani, Metformin", 12);
  assert.equal(vocab[0].word, "Nani");
  assert.equal(vocab[0].description, "Family member name");
  assert.equal(vocab[1].word, "Dolo 650");
  assert.equal(vocab[2].word, "Metformin");
  assert.equal(vocab.length, 12);
  const lowerWords = vocab.map((v) => v.word.toLowerCase());
  assert.equal(new Set(lowerWords).size, vocab.length);
});

test("buildDictateStyleRules returns expected presets", () => {
  assert.equal(buildDictateStyleRules("clean"), undefined);
  assert.match(buildDictateStyleRules("bullets") ?? "", /bullet/i);
  assert.match(buildDictateStyleRules("english_bullets") ?? "", /English/i);
});

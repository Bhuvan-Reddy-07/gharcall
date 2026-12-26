import assert from "node:assert/strict";
import test from "node:test";
import { PARENT_LANG_CODES, getParentCopy } from "../src/lib/parent-copy.ts";

test("parent copy covers 12 Indian languages with localized greetings", () => {
  assert.equal(PARENT_LANG_CODES.length, 12);
  assert.match(getParentCopy("te-IN").greeting("Amma"), /నమస్తే Amma/);
  assert.match(getParentCopy("hi-IN").greeting("Dadi"), /नमस्ते Dadi/);
  assert.match(getParentCopy("ta-IN").greeting("Appa"), /வணக்கம் Appa/);
  assert.match(getParentCopy("kn-IN").greeting("Akka"), /ನಮಸ್ಕಾರ Akka/);
});

test("parent copy falls back cleanly for unsupported language codes", () => {
  const fb = getParentCopy("xx-ZZ");
  assert.match(fb.greeting("Nana"), /Hello Nana/);
  assert.equal(fb.tapSpeak, "Tap & Speak");
});

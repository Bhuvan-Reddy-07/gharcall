import assert from "node:assert/strict";
import test from "node:test";
import { buildStoryKeepsakeHtml, escapeHtml } from "../src/lib/keepsake.ts";

test("escapeHtml neutralizes HTML injection characters", () => {
  assert.equal(
    escapeHtml('<script>alert("x")</script> & \'y\''),
    "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;y&#39;"
  );
});

test("buildStoryKeepsakeHtml preserves Indic script, escapes untrusted input, and omits scripts", () => {
  const html = buildStoryKeepsakeHtml(
    {
      id: "st-test",
      memberId: "mem-amma",
      title: 'Ugadi <2026> & "Joy"',
      language: "te-IN",
      originalText: "మన కొత్త ఇంట్లో మొదటి ఉగాది పచ్చడి <script>bad()</script>",
      englishText: "First Ugadi pachadi in our new home.",
      createdAt: "2026-12-24T18:30:00.000Z",
      durationSec: 40,
      dataSource: "live",
    },
    {
      id: "mem-amma",
      name: "Amma",
      relation: "Mother",
      city: "Vijayawada",
      language: "te-IN",
      phone: "",
      initials: "AM",
      accentHex: "#C8552E",
      targetCadenceDays: 2,
      lastCalledAt: "2026-12-24T18:30:00.000Z",
      notes: "",
    },
    "Telugu (తెలుగు)"
  );

  assert.match(html, /<!doctype html>/);
  assert.match(html, /Telugu \(తెలుగు\)/);
  assert.match(html, /మన కొత్త ఇంట్లో మొదటి ఉగాది పచ్చడి/);
  assert.doesNotMatch(html, /<script>/i);
  assert.match(html, /Ugadi &lt;2026&gt; &amp; &quot;Joy&quot;/);
  assert.match(html, /background: #C8552E/);
});

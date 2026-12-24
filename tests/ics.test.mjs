import assert from "node:assert/strict";
import test from "node:test";
import { buildCallReminderIcs } from "../src/lib/ics.ts";

test("buildCallReminderIcs emits valid RFC 5545 recurring reminder with talking points", () => {
  const member = {
    id: "mem-amma",
    name: "Amma",
    relation: "Mother",
    city: "Vijayawada",
    language: "te-IN",
    phone: "+919000000001",
    initials: "AM",
    accentHex: "#C8552E",
    targetCadenceDays: 2,
    lastCalledAt: "2026-12-20T00:00:00.000Z",
    notes: "Evening calls after 7:30 PM",
  };

  const memory = {
    id: "m-1",
    memberId: "mem-amma",
    createdAt: "2026-12-20T00:00:00.000Z",
    language: "te-IN",
    sourceMode: "codemix",
    originalTranscript: "test",
    englishTranslation: "test",
    summary: "test",
    healthMentions: ["BP tablets"],
    promises: [
      { id: "p1", text: "Order tablets, refill asap", done: false },
      { id: "p2", text: "Done task", done: true },
    ],
    dates: ["Sunday"],
    nextCallTopics: ["Ask about BP refill; morning walk"],
    mood: "health_care",
    dataSource: "live",
    modelUsed: "saaras:v4",
  };

  // Fixed time before 19:30 -> schedules same day at 19:30
  const ics = buildCallReminderIcs(member, memory, new Date(2026, 11, 25, 10, 0, 0));

  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.match(ics, /END:VCALENDAR\r\n$/);
  assert.match(ics, /DTSTART:20261225T193000\r\n/);
  assert.match(ics, /DTEND:20261225T195000\r\n/);
  assert.match(ics, /RRULE:FREQ=DAILY;INTERVAL=2\r\n/);
  assert.match(ics, /TRIGGER:-PT15M\r\n/);
  // Commas and semicolons escaped properly per RFC 5545
  assert.match(ics, /Ask about BP refill\\; morning walk/);
  assert.match(ics, /Order tablets\\, refill asap/);
  // Completed promises excluded
  assert.doesNotMatch(ics, /Done task/);
});

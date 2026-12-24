import type { FamilyMember, MemoryCard } from "./types";

function escapeIcsText(raw: string): string {
  return raw
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

function formatIcsLocalDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}` +
    `T${pad(d.getHours())}${pad(d.getMinutes())}00`
  );
}

/**
 * Generates an RFC 5545 recurring Call-Home reminder (.ics) with warm talking
 * points, open promises, and phone number embedded inside the event notes.
 */
export function buildCallReminderIcs(
  member: FamilyMember,
  latestMemory?: MemoryCard,
  now: Date = new Date()
): string {
  const start = new Date(now);
  start.setHours(19, 30, 0, 0);
  if (start.getTime() <= now.getTime() + 10 * 60 * 1000) {
    start.setDate(start.getDate() + 1);
  }
  const end = new Date(start.getTime() + 20 * 60 * 1000);

  const noteLines: string[] = [
    `Call ${member.name} (${member.relation}${member.city ? `, ${member.city}` : ""})`,
  ];
  if (member.phone) noteLines.push(`Phone: ${member.phone}`);
  if (member.notes) noteLines.push(`Note: ${member.notes}`);

  if (latestMemory?.nextCallTopics?.length) {
    noteLines.push("", "Warm talking points:");
    for (const topic of latestMemory.nextCallTopics) {
      noteLines.push(`- ${topic}`);
    }
  }

  const openPromises =
    latestMemory?.promises?.filter((p) => !p.done).map((p) => p.text) ?? [];
  if (openPromises.length) {
    noteLines.push("", "Open promises to mention:");
    for (const item of openPromises) {
      noteLines.push(`- ${item}`);
    }
  }

  const intervalDays = Math.max(1, Math.min(30, Math.round(member.targetCadenceDays || 3)));
  const uid = `gharcall-${member.id}-${start.getTime()}@gharcall.local`;
  const stamp = `${now.toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GharCall//Call Family More//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${formatIcsLocalDate(start)}`,
    `DTEND:${formatIcsLocalDate(end)}`,
    `RRULE:FREQ=DAILY;INTERVAL=${intervalDays}`,
    `SUMMARY:${escapeIcsText(`Call ${member.name} (${member.relation}) · GharCall`)}`,
    `DESCRIPTION:${escapeIcsText(noteLines.join("\n"))}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT15M",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(`15 min until your call with ${member.name}`)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n") + "\r\n";
}

export function downloadCallReminderIcs(
  member: FamilyMember,
  latestMemory?: MemoryCard
): void {
  const ics = buildCallReminderIcs(member, latestMemory);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const slug = member.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "family";
  a.href = url;
  a.download = `gharcall-${slug}-reminder.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

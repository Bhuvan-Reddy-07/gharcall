import { NextResponse } from "next/server";
import {
  resolveApiKey,
  sanitizeErrorMessage,
  sarvamPrismPrioritize,
} from "@/lib/sarvam";
import { sampleComputePriority } from "@/lib/fallback-logic";
import { daysSince } from "@/lib/languages";
import type { FamilyMember, MemoryCard } from "@/lib/types";

export async function POST(req: Request) {
  const apiKey = resolveApiKey(req);

  try {
    const body = (await req.json()) as {
      members?: FamilyMember[];
      memories?: MemoryCard[];
    };

    const members = Array.isArray(body.members) ? body.members.slice(0, 8) : [];
    const memories = Array.isArray(body.memories) ? body.memories.slice(0, 50) : [];

    if (!members.length) {
      return NextResponse.json({ error: "No family members provided." }, { status: 400 });
    }

    if (!apiKey) {
      const priorities = members.map((m) => sampleComputePriority(m, memories));
      return NextResponse.json({ priorities, dataSource: "sample" });
    }

    const priorities = await Promise.all(
      members.map(async (member) => {
        const recent = memories.filter((m) => m.memberId === member.id).slice(0, 3);
        const state = {
          name: member.name,
          relation: member.relation,
          city: member.city,
          days_since_last_call: daysSince(member.lastCalledAt),
          target_cadence_days: member.targetCadenceDays,
          open_promises: recent.flatMap((r) => r.promises.filter((p) => !p.done).map((p) => p.text)),
          health_mentions: recent.flatMap((r) => r.healthMentions),
          upcoming_dates: recent.flatMap((r) => r.dates),
          recent_moods: recent.map((r) => r.mood),
          latest_summary: recent[0]?.summary ?? "No recent call summary logged.",
        };

        return sarvamPrismPrioritize({
          apiKey,
          memberId: member.id,
          state,
        });
      })
    );

    return NextResponse.json({ priorities, dataSource: "live" });
  } catch (err) {
    return NextResponse.json(
      { error: sanitizeErrorMessage(err, apiKey) },
      { status: 502 }
    );
  }
}

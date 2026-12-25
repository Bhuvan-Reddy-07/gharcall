import { NextResponse } from "next/server";
import {
  resolveApiKey,
  sanitizeErrorMessage,
  sarvamChatExtract,
} from "@/lib/sarvam";
import { sampleExtractMemory } from "@/lib/fallback-logic";

export async function POST(req: Request) {
  const apiKey = resolveApiKey(req);

  try {
    const body = (await req.json()) as {
      transcript?: string;
      memberName?: string;
      relation?: string;
      language?: string;
      model?: string;
    };

    const transcript = (body.transcript ?? "").trim();
    const memberName = (body.memberName ?? "Family").trim().slice(0, 60);
    const relation = (body.relation ?? "Relative").trim().slice(0, 40);
    const language = (body.language ?? "hi-IN").trim();
    const model = (body.model ?? "sarvam-105b-conversations").trim();

    if (!transcript) {
      return NextResponse.json(
        { error: "Transcript text is required." },
        { status: 400 }
      );
    }

    if (!apiKey) {
      const sample = sampleExtractMemory(transcript, memberName);
      return NextResponse.json({ ...sample, dataSource: "sample" });
    }

    const result = await sarvamChatExtract({
      apiKey,
      transcript,
      memberName,
      relation,
      language,
      model,
    });

    return NextResponse.json({ ...result, dataSource: "live" });
  } catch (err) {
    return NextResponse.json(
      { error: sanitizeErrorMessage(err, apiKey) },
      { status: 502 }
    );
  }
}

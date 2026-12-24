import { NextResponse } from "next/server";
import {
  bulbulSpeak,
  resolveApiKey,
  sanitizeErrorMessage,
} from "@/lib/sarvam";

export async function POST(req: Request) {
  const apiKey = resolveApiKey(req);

  try {
    const body = (await req.json()) as {
      text?: string;
      targetLanguageCode?: string;
      speaker?: string;
      pace?: number;
    };

    const text = (body.text ?? "").trim();
    const targetLanguageCode = (body.targetLanguageCode ?? "hi-IN").trim();
    const pace = Math.max(0.7, Math.min(1.4, Number(body.pace) || 1.0));

    if (!text) {
      return NextResponse.json({ error: "Text is required to synthesize audio." }, { status: 400 });
    }
    if (text.length > 600) {
      return NextResponse.json(
        { error: "Keep spoken postcards under 600 characters to conserve credits." },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json({
        audioBase64: null,
        modelUsed: "sample-preview (add free SARVAM_API_KEY for live bulbul:v4-flash audio)",
        speakerUsed: body.speaker ?? "browser-tts-preview",
        dataSource: "sample",
      });
    }

    const result = await bulbulSpeak({
      apiKey,
      text,
      targetLanguageCode,
      speaker: body.speaker,
      pace,
    });

    return NextResponse.json({
      ...result,
      dataSource: "live",
    });
  } catch (err) {
    return NextResponse.json(
      { error: sanitizeErrorMessage(err, apiKey) },
      { status: 502 }
    );
  }
}

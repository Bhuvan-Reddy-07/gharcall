import { NextResponse } from "next/server";
import {
  resolveApiKey,
  saarasTranscribe,
  sanitizeErrorMessage,
} from "@/lib/sarvam";

const MAX_AUDIO_BYTES = 8 * 1024 * 1024;
const ALLOWED_MODES = new Set([
  "transcribe",
  "translate",
  "verbatim",
  "translit",
  "codemix",
]);

export async function POST(req: Request) {
  const apiKey = resolveApiKey(req);

  try {
    const form = await req.formData();
    const file = form.get("file");
    const languageCode = String(form.get("language_code") ?? "auto");
    const rawMode = String(form.get("mode") ?? "codemix");
    const mode = ALLOWED_MODES.has(rawMode)
      ? (rawMode as "transcribe" | "translate" | "verbatim" | "translit" | "codemix")
      : "codemix";

    if (!(file instanceof Blob)) {
      return NextResponse.json({ error: "Please attach an audio clip." }, { status: 400 });
    }
    if (file.size === 0 || file.size > MAX_AUDIO_BYTES) {
      return NextResponse.json(
        { error: "Audio clip must be between 1 byte and 8 MB." },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json({
        transcript:
          "అమ్మా, Sunday BP tablets అయిపోతున్నాయి, మర్చిపోకుండా pharmacy నుండి order పెట్టు. Nanna knee checkup Jan 4 న ఉంది.",
        languageCode: languageCode === "auto" ? "te-IN" : languageCode,
        modelUsed: "sample-preview (add free SARVAM_API_KEY for live saaras:v4)",
        dataSource: "sample",
      });
    }

    const fileName = file instanceof File ? file.name : "voice-note.webm";
    const result = await saarasTranscribe({
      apiKey,
      file,
      fileName,
      languageCode,
      mode,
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

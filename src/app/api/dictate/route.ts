import { NextResponse } from "next/server";
import {
  resolveApiKey,
  sanitizeErrorMessage,
  sarvamDictate,
} from "@/lib/sarvam";
import {
  buildDictateStyleRules,
  buildDictateVocabulary,
} from "@/lib/dictate";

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
    const memberName = String(form.get("member_name") ?? "").slice(0, 60);
    const customVocabRaw = String(form.get("custom_vocab") ?? "").slice(0, 500);
    const stylePreset = String(form.get("style_preset") ?? "clean");

    if (!(file instanceof Blob)) {
      return NextResponse.json(
        { error: "Please attach an audio clip (up to 30 seconds)." },
        { status: 400 }
      );
    }
    if (file.size === 0 || file.size > MAX_AUDIO_BYTES) {
      return NextResponse.json(
        { error: "Audio clip must be between 1 byte and 8 MB." },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json({
        transcript: "uh tell amma to take telmi sartan forty mg and crocin after breakfast",
        text:
          stylePreset === "bullets" || stylePreset === "english_bullets"
            ? "- Telmisartan 40 mg after breakfast\n- Crocin if needed\n- Remind Amma warmly"
            : "Tell Amma to take Telmisartan 40 mg and Crocin after breakfast.",
        languageCode: languageCode === "auto" ? "en-IN" : languageCode,
        modelUsed: "sample-preview (connect SARVAM_API_KEY for live dictate-v1)",
        corrections: [
          { heard: "telmi sartan", source: "vocabulary", wrote: "Telmisartan" },
          { heard: "crocin", source: "vocabulary", wrote: "Crocin" },
        ],
        degraded: null,
        durationSec: 5.2,
        dataSource: "sample",
      });
    }

    const vocabulary = buildDictateVocabulary(memberName, customVocabRaw);
    const styleRules = buildDictateStyleRules(stylePreset);
    const fileName = file instanceof File ? file.name : "voice-note.webm";

    const result = await sarvamDictate({
      apiKey,
      file,
      fileName,
      languageCode,
      mode,
      vocabulary,
      styleRules,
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

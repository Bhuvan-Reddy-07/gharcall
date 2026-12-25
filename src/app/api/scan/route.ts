import { NextResponse } from "next/server";
import {
  resolveApiKey,
  sanitizeErrorMessage,
  sarvamSummarizeNote,
  visionParseDocument,
} from "@/lib/sarvam";
import { getLanguage } from "@/lib/languages";

export const maxDuration = 30;

const MAX_DOC_BYTES = 8 * 1024 * 1024;

export async function POST(req: Request) {
  const apiKey = resolveApiKey(req);

  try {
    const form = await req.formData();
    const file = form.get("file");
    const languageCode = String(form.get("language_code") ?? "hi-IN");
    const lang = getLanguage(languageCode);

    if (!(file instanceof Blob)) {
      return NextResponse.json(
        { error: "Please attach a photo or PDF note from home." },
        { status: 400 }
      );
    }
    if (file.size === 0 || file.size > MAX_DOC_BYTES) {
      return NextResponse.json(
        { error: "File must be between 1 byte and 8 MB." },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json({
        extractedText:
          "Sample Handwritten Note Preview:\n• Metformin 500mg — Morning & Night (after food)\n• Send gas cylinder refill payment before Friday\n• Cousin Ravi's housewarming: Jan 18, 11 AM",
        summary:
          "Sample scan preview showing how Sarvam Vision parses regional handwritten prescriptions, grocery slips, or invites into structured family reminders.",
        actionItems: [
          "Metformin 500mg — Morning & Night after meals",
          "Pay gas cylinder refill before Friday",
          "Save Jan 18, 11 AM — Ravi's housewarming",
        ],
        spokenDigest:
          lang.code === "te-IN"
            ? "ఈ నమూనా నోట్‌లో: రోజు ఉదయం మరియు రాత్రి భోజనం తర్వాత మెట్‌ఫార్మిన్, శుక్రవారం లోపల గ్యాస్ రీఫిల్, జనవరి 18 న రవి గృహప్రవేశం ఉన్నాయి."
            : "This sample note includes Metformin morning and night after food, gas refill before Friday, and Ravi's housewarming on Jan 18 at 11 AM.",
        modelUsed: "sample-preview (connect SARVAM_API_KEY for live sarvam-vision + sarvam-105b)",
        dataSource: "sample",
      });
    }

    const fileName = file instanceof File ? file.name : "family-note.png";
    const parsed = await visionParseDocument({
      apiKey,
      file,
      fileName,
      languageCode: lang.code,
    });

    const digest = await sarvamSummarizeNote({
      apiKey,
      extractedText: parsed.extractedText,
      targetLanguageCode: lang.code,
    });

    return NextResponse.json({
      extractedText: parsed.extractedText,
      summary: digest.summary,
      actionItems: digest.actionItems,
      spokenDigest: digest.spokenDigest,
      jobId: parsed.jobId,
      modelUsed: `${parsed.modelUsed} + ${digest.modelUsed}`,
      dataSource: "live",
    });
  } catch (err) {
    return NextResponse.json(
      { error: sanitizeErrorMessage(err, apiKey) },
      { status: 502 }
    );
  }
}

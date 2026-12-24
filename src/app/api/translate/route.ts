import { NextResponse } from "next/server";
import {
  resolveApiKey,
  sanitizeErrorMessage,
  sarvamTranslate,
} from "@/lib/sarvam";
import { sampleTranslateText } from "@/lib/fallback-logic";
import { getLanguage } from "@/lib/languages";

export async function POST(req: Request) {
  const apiKey = resolveApiKey(req);

  try {
    const body = (await req.json()) as {
      text?: string;
      targetLanguageCode?: string;
      compareFormal?: boolean;
    };

    const text = (body.text ?? "").trim();
    const targetLanguageCode = (body.targetLanguageCode ?? "hi-IN").trim();
    const compareFormal = body.compareFormal !== false;

    if (!text) {
      return NextResponse.json({ error: "Please enter a message to translate." }, { status: 400 });
    }
    if (text.length > 1000) {
      return NextResponse.json(
        { error: "Keep postcards under 1,000 characters to conserve credits." },
        { status: 400 }
      );
    }

    if (!apiKey) {
      const sample = sampleTranslateText(text, targetLanguageCode);
      return NextResponse.json({
        translatedText: sample.translatedText,
        formalComparison: compareFormal ? sample.formalComparison : null,
        modelUsed: sample.modelUsed,
        dataSource: "sample",
      });
    }

    const lang = getLanguage(targetLanguageCode);
    const warmPromise = sarvamTranslate({
      apiKey,
      input: text,
      sourceLanguageCode: "auto",
      targetLanguageCode,
      model: lang.mayuraSupported ? "mayura:v1" : "sarvam-translate:v1",
      mode: "modern-colloquial",
    });

    const formalPromise =
      compareFormal && lang.mayuraSupported
        ? sarvamTranslate({
            apiKey,
            input: text,
            sourceLanguageCode: "en-IN",
            targetLanguageCode,
            model: "sarvam-translate:v1",
          }).catch(() => null)
        : Promise.resolve(null);

    const [warm, formal] = await Promise.all([warmPromise, formalPromise]);

    return NextResponse.json({
      translatedText: warm.translatedText,
      formalComparison: formal?.translatedText ?? null,
      modelUsed: formal ? `${warm.modelUsed} + ${formal.modelUsed}` : warm.modelUsed,
      sourceDetected: warm.sourceDetected,
      dataSource: "live",
    });
  } catch (err) {
    return NextResponse.json(
      { error: sanitizeErrorMessage(err, apiKey) },
      { status: 502 }
    );
  }
}

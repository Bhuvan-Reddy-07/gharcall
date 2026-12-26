import { NextResponse } from "next/server";
import { hasServerApiKey } from "@/lib/sarvam";

export async function GET(req: Request) {
  const hasSessionKey = Boolean(req.headers.get("x-sarvam-session-key")?.trim());
  const serverKey = hasServerApiKey();
  const liveReady = serverKey || hasSessionKey;

  return NextResponse.json({
    liveReady,
    hasServerKey: serverKey,
    hasSessionKey,
    models: {
      saaras: "saaras:v4",
      dictate: "dictate-v1 (POST /v2/dictate)",
      sarvam105b: "sarvam-105b-conversations",
      tokenFactory: "gemma4 / qwen38-27b / glm5.3-flash / embeddinggemma-2",
      prism: "sarvam-prism",
      mayura: "mayura:v1 / sarvam-translate:v1",
      bulbul: "bulbul:v4-flash (v3 fallback)",
      vision: "sarvam-vision (doc-ai/v1)",
    },
  });
}

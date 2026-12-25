import { NextResponse } from "next/server";
import { resolveApiKey, sanitizeErrorMessage } from "@/lib/sarvam";
import { rankBySimilarity } from "@/lib/semantic";

interface SearchDoc {
  id: string;
  text: string;
}

export async function POST(req: Request) {
  const apiKey = resolveApiKey(req);

  try {
    const body = (await req.json()) as {
      query?: string;
      docs?: SearchDoc[];
    };

    const query = (body.query ?? "").trim().slice(0, 300);
    const docs = Array.isArray(body.docs)
      ? body.docs
          .slice(0, 25)
          .map((d) => ({
            id: String(d.id ?? ""),
            text: String(d.text ?? "").trim().slice(0, 600),
          }))
          .filter((d) => d.id && d.text)
      : [];

    if (!query || !docs.length) {
      return NextResponse.json(
        { error: "Query and documents are required." },
        { status: 400 }
      );
    }

    if (!apiKey) {
      const qWords = query.toLowerCase().split(/\s+/).filter(Boolean);
      const matches = docs
        .map((d) => {
          const hay = d.text.toLowerCase();
          const hits = qWords.filter((w) => hay.includes(w)).length;
          return {
            id: d.id,
            score: hits ? Math.min(95, Math.round((hits / qWords.length) * 85)) : 0,
          };
        })
        .filter((m) => m.score > 0)
        .sort((a, b) => b.score - a.score);

      return NextResponse.json({
        matches,
        modelUsed: "sample-preview (connect SARVAM_API_KEY for embeddinggemma-2)",
        dataSource: "sample",
      });
    }

    const inputs = [query, ...docs.map((d) => d.text)];
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);

    try {
      const res = await fetch("https://api.sarvam.ai/v2/embeddings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-subscription-key": apiKey,
        },
        body: JSON.stringify({
          model: "embeddinggemma-2",
          input: inputs,
        }),
        signal: controller.signal,
        cache: "no-store",
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(
          `Embedding API failed — HTTP ${res.status}: ${sanitizeErrorMessage(txt, apiKey)}`
        );
      }

      const json = (await res.json()) as {
        model?: string;
        data?: Array<{ index?: number; embedding?: number[] }>;
      };

      const rows = [...(json.data ?? [])].sort(
        (a, b) => (a.index ?? 0) - (b.index ?? 0)
      );
      const queryEmb = rows[0]?.embedding ?? [];
      const docItems = docs
        .map((d, i) => ({
          id: d.id,
          embedding: rows[i + 1]?.embedding ?? [],
        }))
        .filter((x) => x.embedding.length > 0);

      const matches = rankBySimilarity(queryEmb, docItems, 25);

      return NextResponse.json({
        matches,
        modelUsed: json.model ?? "embeddinggemma-2",
        dataSource: "live",
      });
    } finally {
      clearTimeout(timer);
    }
  } catch (err) {
    return NextResponse.json(
      { error: sanitizeErrorMessage(err, apiKey) },
      { status: 502 }
    );
  }
}

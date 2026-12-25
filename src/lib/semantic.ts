export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || !b.length || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    const y = b[i];
    if (!Number.isFinite(x) || !Number.isFinite(y)) return 0;
    dot += x * y;
    normA += x * x;
    normB += y * y;
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom > 0 ? dot / denom : 0;
}

export interface RankedMatch {
  id: string;
  score: number; // 0..100 integer percentage
}

export function rankBySimilarity(
  queryEmbedding: number[],
  items: Array<{ id: string; embedding: number[] }>,
  minScorePct = 20
): RankedMatch[] {
  return items
    .map((item) => {
      const raw = cosineSimilarity(queryEmbedding, item.embedding);
      // Map cosine similarity [-1,1] smoothly into a readable 0..100 percentage
      const pct = Math.max(0, Math.min(100, Math.round(raw * 100)));
      return { id: item.id, score: pct };
    })
    .filter((m) => m.score >= minScorePct)
    .sort((a, b) => b.score - a.score);
}

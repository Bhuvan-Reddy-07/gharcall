export interface DictateVocabularyEntry {
  word: string;
  sounds_like?: string[];
  description?: string;
}

export type DictateStylePreset = "clean" | "bullets" | "english_bullets";

export const DEFAULT_FAMILY_VOCAB: DictateVocabularyEntry[] = [
  { word: "Telmisartan", description: "Blood pressure tablet" },
  { word: "Amlodipine", description: "Blood pressure tablet" },
  { word: "Metformin", description: "Diabetes tablet" },
  { word: "Crocin", description: "Fever and pain medicine" },
  { word: "Ecosprin", description: "Blood thinner tablet" },
  { word: "Atorvastatin", description: "Cholesterol tablet" },
  { word: "Pantoprazole", description: "Acidity tablet" },
  { word: "Thyronorm", description: "Thyroid medicine" },
  { word: "Sankranti", description: "Indian harvest festival" },
  { word: "Amma", description: "Mother" },
  { word: "Appa", description: "Father" },
  { word: "Nanna", description: "Father in Telugu" },
  { word: "Dadi", description: "Paternal grandmother" },
  { word: "Dada", description: "Paternal grandfather" },
];

export const DICTATE_STYLE_RULES: Record<DictateStylePreset, string | undefined> = {
  clean: undefined,
  bullets:
    'Remove fillers and false starts. Put each medicine, reminder, promise, or date on its own bullet starting with "- ".',
  english_bullets:
    'Translate clearly into warm English. Put each medicine, reminder, promise, or date on its own bullet starting with "- ".',
};

export function parseVocabList(raw: string, maxEntries = 20): DictateVocabularyEntry[] {
  if (!raw || !raw.trim()) return [];
  const seen = new Set<string>();
  const out: DictateVocabularyEntry[] = [];
  for (const part of raw.split(/[,;\n]+/)) {
    const word = part.trim().slice(0, 60);
    if (!word) continue;
    const key = word.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ word });
    if (out.length >= maxEntries) break;
  }
  return out;
}

export function buildDictateVocabulary(
  memberName?: string,
  customRaw?: string,
  maxTotal = 24
): DictateVocabularyEntry[] {
  const seen = new Set<string>();
  const result: DictateVocabularyEntry[] = [];

  const pushUnique = (entry: DictateVocabularyEntry) => {
    const clean = entry.word.trim().slice(0, 60);
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    result.push({
      word: clean,
      ...(entry.description ? { description: entry.description } : {}),
    });
  };

  if (memberName?.trim()) {
    pushUnique({ word: memberName.trim(), description: "Family member name" });
  }
  if (customRaw) {
    for (const item of parseVocabList(customRaw, maxTotal)) {
      pushUnique(item);
      if (result.length >= maxTotal) return result;
    }
  }
  for (const item of DEFAULT_FAMILY_VOCAB) {
    if (result.length >= maxTotal) break;
    pushUnique(item);
  }
  return result;
}

export function buildDictateStyleRules(preset?: string): string | undefined {
  if (preset === "bullets") return DICTATE_STYLE_RULES.bullets;
  if (preset === "english_bullets") return DICTATE_STYLE_RULES.english_bullets;
  return undefined;
}

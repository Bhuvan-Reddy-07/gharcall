import type { LanguageOption } from "./types";

export const INDIAN_LANGUAGES: LanguageOption[] = [
  {
    code: "hi-IN",
    label: "Hindi",
    nativeLabel: "हिन्दी",
    tag: "hi",
    mayuraSupported: true,
    bulbulSupported: true,
    v4Speaker: "kavya_hi_conversational",
    v3Speaker: "kavya",
  },
  {
    code: "te-IN",
    label: "Telugu",
    nativeLabel: "తెలుగు",
    tag: "te",
    mayuraSupported: true,
    bulbulSupported: true,
    v4Speaker: "kavya_te_conversational",
    v3Speaker: "priya",
  },
  {
    code: "ta-IN",
    label: "Tamil",
    nativeLabel: "தமிழ்",
    tag: "ta",
    mayuraSupported: true,
    bulbulSupported: true,
    v4Speaker: "priya_ta_conversational",
    v3Speaker: "ritu",
  },
  {
    code: "kn-IN",
    label: "Kannada",
    nativeLabel: "ಕನ್ನಡ",
    tag: "kn",
    mayuraSupported: true,
    bulbulSupported: true,
    v4Speaker: "priya_kn_conversational",
    v3Speaker: "kavya",
  },
  {
    code: "ml-IN",
    label: "Malayalam",
    nativeLabel: "മലയാളം",
    tag: "ml",
    mayuraSupported: true,
    bulbulSupported: true,
    v4Speaker: "priya_ml_conversational",
    v3Speaker: "priya",
  },
  {
    code: "bn-IN",
    label: "Bengali",
    nativeLabel: "বাংলা",
    tag: "bn",
    mayuraSupported: true,
    bulbulSupported: true,
    v4Speaker: "ishita_bn_conversational",
    v3Speaker: "pooja",
  },
  {
    code: "mr-IN",
    label: "Marathi",
    nativeLabel: "मराठी",
    tag: "mr",
    mayuraSupported: true,
    bulbulSupported: true,
    v4Speaker: "kavya_mr_conversational",
    v3Speaker: "neha",
  },
  {
    code: "gu-IN",
    label: "Gujarati",
    nativeLabel: "ગુજરાતી",
    tag: "gu",
    mayuraSupported: true,
    bulbulSupported: true,
    v4Speaker: "priya_gu_conversational",
    v3Speaker: "ritu",
  },
  {
    code: "pa-IN",
    label: "Punjabi",
    nativeLabel: "ਪੰਜਾਬੀ",
    tag: "pa",
    mayuraSupported: true,
    bulbulSupported: true,
    v4Speaker: "simran_pa_conversational",
    v3Speaker: "simran",
  },
  {
    code: "od-IN",
    label: "Odia",
    nativeLabel: "ଓଡ଼ିଆ",
    tag: "od",
    mayuraSupported: true,
    bulbulSupported: true,
    v4Speaker: "priya_od_conversational",
    v3Speaker: "priya",
  },
  {
    code: "en-IN",
    label: "English (India)",
    nativeLabel: "English",
    tag: "en",
    mayuraSupported: true,
    bulbulSupported: true,
    v4Speaker: "ishita_enhi_companion",
    v3Speaker: "shubh",
  },
  // Extended scheduled languages supported by sarvam-translate:v1 & saaras:v4
  {
    code: "as-IN",
    label: "Assamese",
    nativeLabel: "অসমীয়া",
    tag: "as",
    mayuraSupported: false,
    bulbulSupported: false,
    v4Speaker: "ishita_enhi_companion",
    v3Speaker: "priya",
  },
  {
    code: "mr-formal",
    label: "Sanskrit",
    nativeLabel: "संस्कृतम्",
    tag: "sa",
    mayuraSupported: false,
    bulbulSupported: false,
    v4Speaker: "kavya_hi_conversational",
    v3Speaker: "kavya",
  },
  {
    code: "ne-IN",
    label: "Nepali",
    nativeLabel: "नेपाली",
    tag: "ne",
    mayuraSupported: false,
    bulbulSupported: false,
    v4Speaker: "kavya_hi_conversational",
    v3Speaker: "kavya",
  },
  {
    code: "mai-IN",
    label: "Maithili",
    nativeLabel: "मैथिली",
    tag: "mai",
    mayuraSupported: false,
    bulbulSupported: false,
    v4Speaker: "kavya_hi_conversational",
    v3Speaker: "kavya",
  },
  {
    code: "kok-IN",
    label: "Konkani",
    nativeLabel: "कोंकणी",
    tag: "kok",
    mayuraSupported: false,
    bulbulSupported: false,
    v4Speaker: "kavya_hi_conversational",
    v3Speaker: "neha",
  },
  {
    code: "ur-IN",
    label: "Urdu",
    nativeLabel: "اردو",
    tag: "ur",
    mayuraSupported: false,
    bulbulSupported: false,
    v4Speaker: "kavya_hi_conversational",
    v3Speaker: "shubh",
  },
].map((l) => (l.tag === "sa" ? { ...l, code: "sa-IN" } : l));

export const CORE_LANGUAGES = INDIAN_LANGUAGES.filter((l) => l.bulbulSupported);

export const V3_SPEAKERS = [
  { id: "kavya", label: "Kavya — Warm & clear" },
  { id: "priya", label: "Priya — Gentle & friendly" },
  { id: "shubh", label: "Shubh — Calm & steady" },
  { id: "ritu", label: "Ritu — Bright & expressive" },
  { id: "simran", label: "Simran — Lively & conversational" },
  { id: "rahul", label: "Rahul — Conversational & warm" },
];

export function getLanguage(code: string): LanguageOption {
  return (
    INDIAN_LANGUAGES.find((l) => l.code === code) ?? INDIAN_LANGUAGES[0]
  );
}

export function daysSince(isoDate: string, nowMs?: number | null): number {
  const ref = nowMs ?? Date.now();
  const diffMs = ref - new Date(isoDate).getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

export function formatRelativeDays(isoDate: string, nowMs?: number | null): string {
  if (nowMs === null || nowMs === undefined) return "Recently";
  const d = daysSince(isoDate, nowMs);
  if (d === 0) return "Today";
  if (d === 1) return "Yesterday";
  return `${d} days ago`;
}

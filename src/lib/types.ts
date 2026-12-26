export type ApiModelKey =
  | "saaras"
  | "dictate"
  | "sarvam105b"
  | "tokenFactory"
  | "prism"
  | "mayura"
  | "bulbul"
  | "vision";

export type DataSource = "live" | "sample";

export type CallMood =
  | "warm"
  | "missing_you"
  | "health_care"
  | "celebrating"
  | "urgent"
  | "everyday";

export interface LanguageOption {
  code: string;
  label: string;
  nativeLabel: string;
  tag: string;
  mayuraSupported: boolean;
  bulbulSupported: boolean;
  v4Speaker: string;
  v3Speaker: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  city: string;
  language: string;
  phone: string;
  initials: string;
  accentHex: string;
  targetCadenceDays: number;
  lastCalledAt: string;
  notes: string;
}

export interface MemoryCard {
  id: string;
  memberId: string;
  createdAt: string;
  language: string;
  sourceMode: "transcribe" | "codemix" | "translate" | "verbatim" | "translit";
  originalTranscript: string;
  englishTranslation: string;
  summary: string;
  healthMentions: string[];
  promises: { id: string; text: string; done: boolean }[];
  dates: string[];
  nextCallTopics: string[];
  mood: CallMood;
  dataSource: DataSource;
  modelUsed: string;
}

export interface FamilyStory {
  id: string;
  memberId: string;
  title: string;
  language: string;
  originalText: string;
  englishText: string;
  createdAt: string;
  durationSec: number;
  dataSource: DataSource;
}

export interface PrismPriority {
  memberId: string;
  callTodayProb: number; // 0..1 calibrated probability
  urgencyIndex: number; // 0..4
  urgencyLabel: "Relaxed" | "Soon" | "This Week" | "Today" | "Urgent";
  reasonKey: string;
  reasonLabel: string;
  reasonProbs: Record<string, number>;
  dataSource: DataSource;
  modelUsed: string;
  updatedAt: string;
}

export interface SavedPostcard {
  id: string;
  memberId: string;
  createdAt: string;
  draftText: string;
  translatedText: string;
  formalComparison: string | null;
  targetLanguage: string;
  mood: CallMood;
  speaker: string;
  modelUsed: string;
  audioBase64?: string;
  dataSource: DataSource;
}

export interface ScannedNote {
  id: string;
  memberId: string;
  createdAt: string;
  fileName: string;
  language: string;
  extractedText: string;
  summary: string;
  actionItems: string[];
  spokenDigest: string;
  dataSource: DataSource;
  modelUsed: string;
}

export interface ApiCallLog {
  total: number;
  byModel: Record<ApiModelKey, number>;
}

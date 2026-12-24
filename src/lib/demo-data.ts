import type {
  FamilyMember,
  FamilyStory,
  MemoryCard,
  PrismPriority,
  SavedPostcard,
  ScannedNote,
} from "./types";

// Fixed reference anchor (Dec 25, 2026 IST) so SSR prerender stays deterministic
const ANCHOR_MS = Date.parse("2026-12-24T18:30:00.000Z");

function daysAgoIso(days: number): string {
  return new Date(ANCHOR_MS - days * 24 * 60 * 60 * 1000).toISOString();
}

export const SAMPLE_MEMBERS: FamilyMember[] = [
  {
    id: "mem-amma",
    name: "Amma",
    relation: "Mother",
    city: "Vijayawada",
    language: "te-IN",
    phone: "+919000000001",
    initials: "AM",
    accentHex: "#C8552E",
    targetCadenceDays: 2,
    lastCalledAt: daysAgoIso(5),
    notes: "Prefers evening calls after 7:30 PM. Always asks if you ate properly.",
  },
  {
    id: "mem-dadi",
    name: "Dadi",
    relation: "Grandmother",
    city: "Jaipur",
    language: "hi-IN",
    phone: "+919000000002",
    initials: "DD",
    accentHex: "#D98A1F",
    targetCadenceDays: 4,
    lastCalledAt: daysAgoIso(8),
    notes: "Loves voice notes and sharing old monsoon recipes.",
  },
  {
    id: "mem-appa",
    name: "Appa",
    relation: "Father",
    city: "Chennai",
    language: "ta-IN",
    phone: "+919000000003",
    initials: "AP",
    accentHex: "#2F6F5E",
    targetCadenceDays: 3,
    lastCalledAt: daysAgoIso(2),
    notes: "Usually free around 8 AM morning walk or Sunday afternoons.",
  },
  {
    id: "mem-akka",
    name: "Akka",
    relation: "Elder Sister",
    city: "Bengaluru",
    language: "kn-IN",
    phone: "+919000000004",
    initials: "AK",
    accentHex: "#5B5F97",
    targetCadenceDays: 5,
    lastCalledAt: daysAgoIso(1),
    notes: "Helps coordinate festival travel plans.",
  },
];

export const SAMPLE_MEMORIES: MemoryCard[] = [
  {
    id: "m-1",
    memberId: "mem-amma",
    createdAt: daysAgoIso(5),
    language: "te-IN",
    sourceMode: "codemix",
    originalTranscript:
      "అమ్మా, Sunday BP tablets అయిపోతున్నాయి, మర్చిపోకుండా pharmacy నుండి order పెట్టు. నాన్న knee checkup కూడా Jan 4 న ఉంది.",
    englishTranslation:
      "Amma mentioned her BP tablets are finishing by Sunday — don't forget to order them from the pharmacy. Also, Nanna's knee checkup is on Jan 4.",
    summary:
      "BP tablets run out this Sunday; Nanna has an orthopedic checkup scheduled for January 4.",
    healthMentions: ["BP tablets running low by Sunday", "Nanna's knee checkup on Jan 4"],
    promises: [
      { id: "p-1", text: "Order Amma's BP tablets refill online", done: false },
      { id: "p-2", text: "Remind Nanna about Jan 4 X-ray reports", done: false },
    ],
    dates: ["Sunday — Medicine refill", "Jan 4 — Knee checkup"],
    nextCallTopics: [
      "Confirm whether the BP medicine strip arrived safely",
      "Ask how Nanna's knee pain felt after walking",
      "Mention hostel exams wrapping up next week",
    ],
    mood: "health_care",
    dataSource: "sample",
    modelUsed: "sample-preview (saaras:v4 + sarvam-105b)",
  },
  {
    id: "m-2",
    memberId: "mem-dadi",
    createdAt: daysAgoIso(8),
    language: "hi-IN",
    sourceMode: "codemix",
    originalTranscript:
      "बेटा, तेरी आवाज़ सुने बहुत दिन हो गए। सर्दी बढ़ गई है, स्वेटर पहनना। संक्रांति पर तिल के लड्डू भिजवा दूँगी।",
    englishTranslation:
      "Child, it has been so many days since I heard your voice. It's getting colder, wear your sweater. I'll send sesame laddoos for Sankranti.",
    summary:
      "Dadi missed your call, reminded you to dress warmly, and plans to send sesame laddoos for Sankranti.",
    healthMentions: [],
    promises: [{ id: "p-3", text: "Send hostel parcel address for Sankranti box", done: false }],
    dates: ["Jan 14 — Makar Sankranti laddoo parcel"],
    nextCallTopics: [
      "Thank her for thinking of the sesame laddoos",
      "Ask how her morning chai & shawl knitting are going",
      "Record her mango pickle recipe in her voice",
    ],
    mood: "missing_you",
    dataSource: "sample",
    modelUsed: "sample-preview (saaras:v4 + sarvam-105b)",
  },
  {
    id: "m-3",
    memberId: "mem-appa",
    createdAt: daysAgoIso(2),
    language: "ta-IN",
    sourceMode: "codemix",
    originalTranscript:
      "Next week hackathon project finish பண்ணிட்டு எனக்கு demo அனுப்பு. I'm really proud of how hard you're working!",
    englishTranslation:
      "Finish your hackathon project next week and send me the demo. I'm really proud of how hard you're working!",
    summary: "Appa cheered on your hackathon project and wants to watch your demo once it ships.",
    healthMentions: [],
    promises: [{ id: "p-4", text: "Send Appa a 60-second demo video of GharCall", done: false }],
    dates: ["Dec 30 — Hackathon submission"],
    nextCallTopics: [
      "Walk him through your demo in Tamil",
      "Ask about his morning walk club",
    ],
    mood: "celebrating",
    dataSource: "sample",
    modelUsed: "sample-preview (saaras:v4 + sarvam-105b)",
  },
];

export const SAMPLE_PRIORITIES: PrismPriority[] = [
  {
    memberId: "mem-amma",
    callTodayProb: 0.94,
    urgencyIndex: 4,
    urgencyLabel: "Urgent",
    reasonKey: "health",
    reasonLabel: "Health follow-up mentioned",
    reasonProbs: { health: 0.62, overdue: 0.24, promise: 0.14 },
    dataSource: "sample",
    modelUsed: "sample-preview (sarvam-prism)",
    updatedAt: "2026-12-24T18:30:00.000Z",
  },
  {
    memberId: "mem-dadi",
    callTodayProb: 0.87,
    urgencyIndex: 3,
    urgencyLabel: "Today",
    reasonKey: "missing_you",
    reasonLabel: "They miss hearing from you",
    reasonProbs: { missing_you: 0.54, overdue: 0.36, promise: 0.1 },
    dataSource: "sample",
    modelUsed: "sample-preview (sarvam-prism)",
    updatedAt: "2026-12-24T18:30:00.000Z",
  },
  {
    memberId: "mem-appa",
    callTodayProb: 0.41,
    urgencyIndex: 1,
    urgencyLabel: "Soon",
    reasonKey: "promise",
    reasonLabel: "Open promise to close",
    reasonProbs: { promise: 0.58, checkin: 0.42 },
    dataSource: "sample",
    modelUsed: "sample-preview (sarvam-prism)",
    updatedAt: "2026-12-24T18:30:00.000Z",
  },
  {
    memberId: "mem-akka",
    callTodayProb: 0.18,
    urgencyIndex: 0,
    urgencyLabel: "Relaxed",
    reasonKey: "checkin",
    reasonLabel: "Caught up recently",
    reasonProbs: { checkin: 0.88, overdue: 0.12 },
    dataSource: "sample",
    modelUsed: "sample-preview (sarvam-prism)",
    updatedAt: "2026-12-24T18:30:00.000Z",
  },
];

export const SAMPLE_STORIES: FamilyStory[] = [
  {
    id: "st-1",
    memberId: "mem-dadi",
    title: "Monsoon Roof & Hot Pakoras (1978)",
    language: "hi-IN",
    originalText:
      "सन सत्तर-आठ की बारिश में जब छत टपकती थी, तो तेरे दादाजी पुरानी बाल्टी रखकर रेडियो पर पुराने गाने बजा देते थे। हम सब बैठकर गरम प्याज़ के पकौड़े खाते थे।",
    englishText:
      "In the monsoon of '78, whenever our roof leaked, your grandfather would slide a brass bucket underneath and turn up old songs on the radio. All of us sat around eating hot onion pakoras.",
    createdAt: daysAgoIso(12),
    durationSec: 42,
    dataSource: "sample",
  },
  {
    id: "st-2",
    memberId: "mem-amma",
    title: "First Ugadi in Our New House",
    language: "te-IN",
    originalText:
      "మన కొత్త ఇంట్లో మొదటి ఉగాది రోజున వేపపువ్వు, బెల్లం, మామిడికాయతో పచ్చడి చేసి, ఆరు రుచులూ జీవితంలో ఉంటాయని నాన్నమ్మ చెప్పిన మాటలు నాకు ఇప్పటికీ గుర్తున్నాయి.",
    englishText:
      "On our first Ugadi in the new house, I made pachadi with neem flowers, jaggery, and raw mango — I still remember Grandmother reminding us that life holds all six flavors together.",
    createdAt: daysAgoIso(20),
    durationSec: 38,
    dataSource: "sample",
  },
];

export const SAMPLE_POSTCARDS: SavedPostcard[] = [
  {
    id: "pc-1",
    memberId: "mem-amma",
    createdAt: daysAgoIso(1),
    draftText: "Sorry Amma, stuck in the lab late tonight. I ate dinner — will call you tomorrow at 7 PM!",
    translatedText:
      "క్షమించమ్మా, ఈరోజు రాత్రి ల్యాబ్‌లో ఆలస్యమైంది. నేను భోజనం చేశాను — రేపు సాయంత్రం 7 గంటలకు తప్పకుండా ఫోన్ చేస్తాను!",
    formalComparison:
      "అమ్మ, నేను ఈ రాత్రి ప్రయోగశాలలో ఆలస్యంగా ఉన్నందుకు చింతిస్తున్నాను. నేను రాత్రి భోజనం చేశాను. రేపు రాత్రి 7 గంటలకు నేను మీకు కాల్ చేస్తాను.",
    targetLanguage: "te-IN",
    mood: "warm",
    speaker: "kavya_te_conversational",
    modelUsed: "sample-preview (mayura:v1 + bulbul:v4-flash)",
    dataSource: "sample",
  },
];

export const SAMPLE_SCANS: ScannedNote[] = [
  {
    id: "sc-1",
    memberId: "mem-amma",
    createdAt: daysAgoIso(4),
    fileName: "amma-pharmacy-slip.jpg",
    language: "te-IN",
    extractedText:
      "Telmisartan 40mg — ఉదయం 1 (30 tablets)\nVitamin D3 60K — వారానికి 1\nCalcium + D3 — రాత్రి భోజనం తర్వాత 1\nDr. Rao checkup: Jan 4, 10:30 AM",
    summary:
      "Three regular medicines listed along with Dr. Rao's follow-up appointment on January 4 at 10:30 AM.",
    actionItems: [
      "Telmisartan 40mg — 1 tablet every morning (30-day pack)",
      "Vitamin D3 60K — 1 dose once weekly",
      "Calcium + D3 — 1 tablet after dinner",
      "Calendar reminder: Dr. Rao checkup, Jan 4 at 10:30 AM",
    ],
    spokenDigest:
      "అమ్మ మందుల జాబితా ప్రకారం: రోజూ ఉదయం టెల్మిసార్టన్ 40mg, వారానికి ఒకసారి విటమిన్ D3, రాత్రి భోజనం తర్వాత కాల్షియం తీసుకోవాలి. జనవరి 4 ఉదయం 10:30 కి డాక్టర్ రావు గారి చెకప్ ఉంది.",
    dataSource: "sample",
    modelUsed: "sample-preview (sarvam-vision + sarvam-105b)",
  },
];

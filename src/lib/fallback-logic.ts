import type { CallMood, FamilyMember, MemoryCard, PrismPriority } from "./types";
import { daysSince, getLanguage } from "./languages";

export function sampleExtractMemory(transcript: string, memberName: string) {
  const lower = transcript.toLowerCase();
  const healthMentions: string[] = [];
  const promises: string[] = [];
  const dates: string[] = [];

  if (/tablet|medicine|bp|sugar|doctor|pain|knee|hospital|दवा|डॉक्टर|మందు|చెకప్/.test(lower)) {
    healthMentions.push("Health or medicine reminder detected in this note");
  }
  if (/call|send|order|bring|remind|transfer|fee|भूल|అను|పంపు/.test(lower)) {
    promises.push(`Follow up on the commitment made to ${memberName}`);
  }
  if (/sunday|monday|tomorrow|jan|feb|dec|next week|sankranti|birthday|कल|రేపు|ఆదివారం/.test(lower)) {
    dates.push("Upcoming day or occasion mentioned — verify exact date");
  }

  let mood: CallMood = "warm";
  if (healthMentions.length) mood = "health_care";
  else if (/miss|long time|days|alone|आवाज़|याद/.test(lower)) mood = "missing_you";
  else if (/proud|happy|congrats|won|exam|pass/.test(lower)) mood = "celebrating";

  return {
    englishTranslation: transcript,
    summary: `Sample analysis saved for ${memberName}. Connect your free Sarvam API key for live Saaras v4 transcription and Sarvam 105B extraction.`,
    healthMentions,
    promises,
    dates,
    nextCallTopics: [
      `Follow up warmly on what ${memberName} shared`,
      "Ask about their week and health routine",
      "Set a clear time for the next call",
    ],
    mood,
    modelUsed: "sample-preview (connect SARVAM_API_KEY for live sarvam-105b)",
  };
}

export function sampleComputePriority(
  member: FamilyMember,
  memories: MemoryCard[]
): PrismPriority {
  const memberMems = memories.filter((m) => m.memberId === member.id);
  const days = daysSince(member.lastCalledAt);
  const overdueRatio = days / Math.max(1, member.targetCadenceDays);
  const hasHealth = memberMems.some((m) => m.healthMentions.length > 0);
  const hasOpenPromise = memberMems.some((m) => m.promises.some((p) => !p.done));
  const missingYou = memberMems.some((m) => m.mood === "missing_you");

  let score = Math.min(0.96, 0.15 + overdueRatio * 0.25);
  if (hasHealth) score = Math.min(0.97, score + 0.25);
  if (hasOpenPromise) score = Math.min(0.95, score + 0.12);
  if (missingYou) score = Math.min(0.96, score + 0.15);

  const urgencyIndex =
    score >= 0.85 ? 4 : score >= 0.7 ? 3 : score >= 0.45 ? 2 : score >= 0.25 ? 1 : 0;
  const urgencyLabels: PrismPriority["urgencyLabel"][] = [
    "Relaxed",
    "Soon",
    "This Week",
    "Today",
    "Urgent",
  ];

  const reasonKey = hasHealth
    ? "health"
    : missingYou
      ? "missing_you"
      : overdueRatio >= 1.2
        ? "overdue"
        : hasOpenPromise
          ? "promise"
          : "checkin";

  const reasonLabels: Record<string, string> = {
    health: "Health follow-up mentioned",
    missing_you: "They miss hearing from you",
    overdue: "Past your call rhythm",
    promise: "Open promise to close",
    checkin: "Time for a warm check-in",
  };

  return {
    memberId: member.id,
    callTodayProb: Number(score.toFixed(2)),
    urgencyIndex,
    urgencyLabel: urgencyLabels[urgencyIndex],
    reasonKey,
    reasonLabel: reasonLabels[reasonKey],
    reasonProbs: {
      health: hasHealth ? 0.55 : 0.08,
      overdue: overdueRatio >= 1 ? 0.3 : 0.12,
      promise: hasOpenPromise ? 0.28 : 0.1,
      missing_you: missingYou ? 0.45 : 0.08,
      checkin: 0.2,
    },
    dataSource: "sample",
    modelUsed: "sample-preview (sarvam-prism)",
    updatedAt: new Date().toISOString(),
  };
}

export function sampleTranslateText(text: string, targetLanguageCode: string) {
  const lang = getLanguage(targetLanguageCode);
  const presets: Record<string, { colloquial: string; formal: string }> = {
    "hi-IN": {
      colloquial: "माँ, आज थोड़ा लेट हो गया था लैब में। खाना खा लिया है — कल शाम 7 बजे पक्का कॉल करूँगा! अपना ध्यान रखना।",
      formal: "माताजी, आज प्रयोगशाला में अधिक कार्य के कारण विलंब हो गया। मैंने भोजन कर लिया है। कल सायं 7 बजे मैं अवश्य दूरभाष करूँगा।",
    },
    "te-IN": {
      colloquial: "అమ్మా, ఈరోజు ల్యాబ్‌లో కొంచెం లేట్ అయింది. నేను భోజనం చేశాను — రేపు సాయంత్రం 7 గంటలకు తప్పకుండా కాల్ చేస్తాను!",
      formal: "అమ్మ, ఈరోజు ప్రయోగశాలలో పనుల వల్ల ఆలస్యమైంది. నేను భోజనం పూర్తి చేశాను. రేపు సాయంత్రం 7 గంటలకు ఫోన్ చేస్తాను.",
    },
    "ta-IN": {
      colloquial: "அம்மா, இன்னைக்கு lab-ல கொஞ்சம் late ஆயிடுச்சு. சாப்பிட்டேன் — நாளைக்கு சாயங்காலம் 7 மணிக்கு கண்டிப்பா call பண்ணுறேன்!",
      formal: "அம்மா, இன்று ஆய்வகத்தில் தாமதமாகிவிட்டது. நான் உணவு உண்டேன். நாளை மாலை 7 மணிக்கு நான் அழைக்கிறேன்.",
    },
    "kn-IN": {
      colloquial: "ಅಮ್ಮಾ, ಇವತ್ತು lab ನಲ್ಲಿ ಸ್ವಲ್ಪ late ಆಯ್ತು. ಊಟ ಮಾಡಿದ್ದೀನಿ — ನಾಳೆ ಸಂಜೆ 7 ಗಂಟೆಗೆ ಖಂಡಿತಾ call ಮಾಡ್ತೀನಿ!",
      formal: "ಅಮ್ಮ, ಇಂದು ಪ್ರಯೋಗಾಲಯದಲ್ಲಿ ವಿಳಂಬವಾಯಿತು. ನಾನು ಊಟ ಮಾಡಿದ್ದೇನೆ. ನಾಳೆ ಸಂಜೆ 7 ಗಂಟೆಗೆ ಕರೆ ಮಾಡುತ್ತೇನೆ.",
    },
    "bn-IN": {
      colloquial: "মা, আজ ল্যাবে একটু দেরি হয়ে গেছে। খেয়ে নিয়েছি — কাল সন্ধ্যা ৭টায় ঠিক ফোন করব!",
      formal: "মা, আজ পরীক্ষাগারে কাজ থাকায় বিলম্ব হয়েছে। আমি আহার করেছি। আগামীকাল সন্ধ্যা ৭টায় ফোন করব।",
    },
    "mr-IN": {
      colloquial: "आई, आज लॅबमध्ये थोडा उशीर झाला. जेवण झालं — उद्या संध्याकाळी 7 ला नक्की कॉल करतो!",
      formal: "आई, आज प्रयोगशाळेत कार्य असल्यामुळे उशीर झाला. माझे भोजन झाले आहे. उद्या सायंकाळी 7 वाजता मी फोन करेन.",
    },
  };

  const hit = presets[targetLanguageCode];
  return {
    translatedText:
      hit?.colloquial ??
      `[Sample ${lang.label} preview] ${text} — Connect your free SARVAM_API_KEY for live Mayura v1 translation.`,
    formalComparison:
      hit?.formal ??
      `[Sample formal ${lang.label} comparison] ${text}`,
    modelUsed: "sample-preview (mayura:v1 + sarvam-translate:v1)",
  };
}

export interface ParentLocaleCopy {
  greeting: (name: string) => string;
  listenBtn: string;
  tapSpeak: string;
  tapStop: string;
  processing: string;
  savedTitle: string;
  savedAck: string;
  sendWhatsApp: string;
  switchPrompt: string;
  backLink: string;
  quickLabel: string;
  quickReplies: readonly [string, string, string];
}

const DEFAULT_COPY: ParentLocaleCopy = {
  greeting: (name) => `Hello ${name}! Tell me how your day went.`,
  listenBtn: "Hear Greeting",
  tapSpeak: "Tap & Speak",
  tapStop: "Tap to Finish",
  processing: "Listening carefully…",
  savedTitle: "Message saved with love!",
  savedAck: "Thank you! Your message is ready to share.",
  sendWhatsApp: "Send on WhatsApp",
  switchPrompt: "Language",
  backLink: "Open full GharCall",
  quickLabel: "Or tap a quick reply",
  quickReplies: [
    "I took my medicines today",
    "Please call me tonight",
    "I am doing well, don't worry",
  ],
};

const COPY_BY_LANG: Record<string, ParentLocaleCopy> = {
  "en-IN": DEFAULT_COPY,
  "hi-IN": {
    greeting: (name) => `नमस्ते ${name}! आज आपका दिन कैसा रहा? बताइए।`,
    listenBtn: "संदेश सुनें",
    tapSpeak: "दबाकर बोलें",
    tapStop: "रोकने के लिए दबाएँ",
    processing: "ध्यान से सुन रहे हैं…",
    savedTitle: "आपका संदेश सहेजा गया!",
    savedAck: "धन्यवाद! आपका संदेश भेजने के लिए तैयार है।",
    sendWhatsApp: "WhatsApp पर भेजें",
    switchPrompt: "भाषा",
    backLink: "GharCall खोलें",
    quickLabel: "या एक बटन दबाएँ",
    quickReplies: [
      "मैंने आज की दवा ले ली है",
      "आज रात मुझे फोन करना",
      "मैं बिल्कुल ठीक हूँ, चिंता मत करना",
    ],
  },
  "te-IN": {
    greeting: (name) => `నమస్తే ${name}! ఈరోజు మీ రోజు ఎలా గడిచింది? చెప్పండి.`,
    listenBtn: "పలకరింపు వినండి",
    tapSpeak: "నొక్కి మాట్లాడండి",
    tapStop: "ఆపడానికి నొక్కండి",
    processing: "శ్రద్ధగా వింటున్నాము…",
    savedTitle: "మీ మాట భద్రపరిచాము!",
    savedAck: "ధన్యవాదాలు! మీ సందేశం పంపడానికి సిద్ధంగా ఉంది.",
    sendWhatsApp: "WhatsApp లో పంపండి",
    switchPrompt: "భాష",
    backLink: "GharCall తెరవండి",
    quickLabel: "లేదా ఒక బటన్ నొక్కండి",
    quickReplies: [
      "నేను ఈరోజు మందులు వేసుకున్నాను",
      "ఈ రాత్రి నాకు కాల్ చేయండి",
      "నేను బాగున్నాను, కంగారు పడకండి",
    ],
  },
  "ta-IN": {
    greeting: (name) => `வணக்கம் ${name}! இன்று உங்கள் நாள் எப்படி போனது? சொல்லுங்கள்.`,
    listenBtn: "வாழ்த்தை கேளுங்கள்",
    tapSpeak: "தட்டி பேசுங்கள்",
    tapStop: "நிறுத்த தட்டவும்",
    processing: "கவனமாகக் கேட்கிறோம்…",
    savedTitle: "உங்கள் செய்தி சேமிக்கப்பட்டது!",
    savedAck: "நன்றி! உங்கள் செய்தி அனுப்பத் தயாராக உள்ளது.",
    sendWhatsApp: "WhatsApp இல் அனுப்பவும்",
    switchPrompt: "மொழி",
    backLink: "GharCall திறக்கவும்",
    quickLabel: "அல்லது உடனே தட்டவும்",
    quickReplies: [
      "இன்று மருந்து சாப்பிட்டேன்",
      "இன்று இரவு கால் பண்ணுங்கள்",
      "நான் நன்றாக இருக்கிறேன், கவலைப்படாதே",
    ],
  },
  "kn-IN": {
    greeting: (name) => `ನಮಸ್ಕಾರ ${name}! ಇವತ್ತು ನಿಮ್ಮ ದಿನ ಹೇಗಿತ್ತು? ಹೇಳಿ.`,
    listenBtn: "ಶುಭಾಶಯ ಕೇಳಿ",
    tapSpeak: "ಒತ್ತಿ ಮಾತನಾಡಿ",
    tapStop: "ನಿಲ್ಲಿಸಲು ಒತ್ತಿ",
    processing: "ಗಮನದಿಂದ ಕೇಳುತ್ತಿದ್ದೇವೆ…",
    savedTitle: "ನಿಮ್ಮ ಸಂದೇಶ ಉಳಿಸಲಾಗಿದೆ!",
    savedAck: "ಧನ್ಯವಾದಗಳು! ನಿಮ್ಮ ಸಂದೇಶ ಕಳುಹಿಸಲು ಸಿದ್ಧವಾಗಿದೆ.",
    sendWhatsApp: "WhatsApp ನಲ್ಲಿ ಕಳುಹಿಸಿ",
    switchPrompt: "ಭಾಷೆ",
    backLink: "GharCall ತೆರೆಯಿರಿ",
    quickLabel: "ಅಥವಾ ಒಂದು ಬಟನ್ ಒತ್ತಿ",
    quickReplies: [
      "ಇವತ್ತು ಮಾತ್ರೆ ತೆಗೆದುಕೊಂಡೆ",
      "ಇಂದು ರಾತ್ರಿ ಕರೆ ಮಾಡಿ",
      "ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ, ಚಿಂತೆ ಬೇಡ",
    ],
  },
  "ml-IN": {
    greeting: (name) => `നമസ്കാരം ${name}! ഇന്ന് എങ്ങനെയുണ്ടായിരുന്നു? പറയൂ.`,
    listenBtn: "ആശംസ കേൾക്കൂ",
    tapSpeak: "അമർത്തി സംസാരിക്കൂ",
    tapStop: "നിർത്താൻ അമർത്തൂ",
    processing: "ശ്രദ്ധയോടെ കേൾക്കുന്നു…",
    savedTitle: "സന്ദേശം സൂക്ഷിച്ചു!",
    savedAck: "നന്ദി! സന്ദേശം അയയ്ക്കാൻ തയ്യാറാണ്.",
    sendWhatsApp: "WhatsApp വഴി അയയ്ക്കൂ",
    switchPrompt: "ഭാഷ",
    backLink: "GharCall തുറക്കൂ",
    quickLabel: "അല്ലെങ്കിൽ ഒറ്റ ടാപ്പിൽ പറയൂ",
    quickReplies: [
      "ഇന്ന് മരുന്ന് കഴിച്ചു",
      "ഇന്ന് രാത്രി വിളിക്കൂ",
      "എനിക്ക് സുഖമാണ്, വിഷമിക്കേണ്ട",
    ],
  },
  "bn-IN": {
    greeting: (name) => `নমস্কার ${name}! আজকের দিনটা কেমন কাটল? বলুন।`,
    listenBtn: "বার্তা শুনুন",
    tapSpeak: "চেপে বলুন",
    tapStop: "থামাতে চাপুন",
    processing: "মন দিয়ে শুনছি…",
    savedTitle: "আপনার বার্তা সেভ হয়েছে!",
    savedAck: "ধন্যবাদ! আপনার বার্তা পাঠানোর জন্য তৈরি।",
    sendWhatsApp: "WhatsApp-এ পাঠান",
    switchPrompt: "ভাষা",
    backLink: "GharCall খুলুন",
    quickLabel: "বা এক চাপে জানান",
    quickReplies: [
      "আজকের ওষুধ খেয়ে নিয়েছি",
      "আজ রাতে আমায় ফোন করো",
      "আমি ভালো আছি, চিন্তা করো না",
    ],
  },
  "mr-IN": {
    greeting: (name) => `नमस्कार ${name}! आज तुमचा दिवस कसा गेला? सांगा.`,
    listenBtn: "संदेश ऐका",
    tapSpeak: "दाबून बोला",
    tapStop: "थांबवण्यासाठी दाबा",
    processing: "लक्ष देऊन ऐकत आहोत…",
    savedTitle: "तुमचा संदेश जतन केला!",
    savedAck: "धन्यवाद! तुमचा संदेश पाठवण्यासाठी तयार आहे.",
    sendWhatsApp: "WhatsApp वर पाठवा",
    switchPrompt: "भाषा",
    backLink: "GharCall उघडा",
    quickLabel: "किंवा पटकन निवडा",
    quickReplies: [
      "मी आजची औषधं घेतली आहेत",
      "आज रात्री फोन कर",
      "मी ठीक आहे, काळजी करू नकोस",
    ],
  },
  "gu-IN": {
    greeting: (name) => `નમસ્તે ${name}! આજે તમારો દિવસ કેવો રહ્યો? કહો.`,
    listenBtn: "સંદેશ સાંભળો",
    tapSpeak: "દબાવીને બોલો",
    tapStop: "રોકવા માટે દબાવો",
    processing: "ધ્યાનથી સાંભળી રહ્યા છીએ…",
    savedTitle: "તમારો સંદેશ સચવાયો!",
    savedAck: "આભાર! તમારો સંદેશ મોકલવા માટે તૈયાર છે.",
    sendWhatsApp: "WhatsApp પર મોકલો",
    switchPrompt: "ભાષા",
    backLink: "GharCall ખોલો",
    quickLabel: "અથવા એક બટન દબાવો",
    quickReplies: [
      "મેં આજની દવા લઈ લીધી છે",
      "આજે રાત્રે ફોન કરજો",
      "હું મજામાં છું, ચિંતા ન કરશો",
    ],
  },
  "pa-IN": {
    greeting: (name) => `ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ${name}! ਅੱਜ ਤੁਹਾਡਾ ਦਿਨ ਕਿਵੇਂ ਰਿਹਾ? ਦੱਸੋ।`,
    listenBtn: "ਸੁਨੇਹਾ ਸੁਣੋ",
    tapSpeak: "ਦਬਾ ਕੇ ਬੋਲੋ",
    tapStop: "ਰੋਕਣ ਲਈ ਦਬਾਓ",
    processing: "ਧਿਆਨ ਨਾਲ ਸੁਣ ਰਹੇ ਹਾਂ…",
    savedTitle: "ਤੁਹਾਡਾ ਸੁਨੇਹਾ ਸੇਵ ਹੋ ਗਿਆ!",
    savedAck: "ਧੰਨਵਾਦ! ਤੁਹਾਡਾ ਸੁਨੇਹਾ ਭੇਜਣ ਲਈ ਤਿਆਰ ਹੈ।",
    sendWhatsApp: "WhatsApp 'ਤੇ ਭੇਜੋ",
    switchPrompt: "ਭਾਸ਼ਾ",
    backLink: "GharCall ਖੋਲ੍ਹੋ",
    quickLabel: "ਜਾਂ ਇਕ ਟੈਪ ਕਰੋ",
    quickReplies: [
      "ਮੈਂ ਅੱਜ ਦੀ ਦਵਾਈ ਲੈ ਲਈ ਹੈ",
      "ਅੱਜ ਰਾਤ ਮੈਨੂੰ ਫ਼ੋਨ ਕਰਨਾ",
      "ਮੈਂ ਠੀਕ ਹਾਂ, ਚਿੰਤਾ ਨਾ ਕਰੋ",
    ],
  },
  "od-IN": {
    greeting: (name) => `ନମସ୍କାର ${name}! ଆଜି ଆପଣଙ୍କ ଦିନ କେମିତି କଟିଲା? କୁହନ୍ତୁ।`,
    listenBtn: "ବାର୍ତ୍ତା ଶୁଣନ୍ତୁ",
    tapSpeak: "ଦବାଇ କୁହନ୍ତୁ",
    tapStop: "ବନ୍ଦ କରିବାକୁ ଦବାନ୍ତୁ",
    processing: "ଧ୍ୟାନ ଦେଇ ଶୁଣୁଛୁ…",
    savedTitle: "ଆପଣଙ୍କ ବାର୍ତ୍ତା ସଞ୍ଚିତ ହେଲା!",
    savedAck: "ଧନ୍ୟବାଦ! ଆପଣଙ୍କ ବାର୍ତ୍ତା ପଠାଇବା ପାଇଁ ପ୍ରସ୍ତୁତ।",
    sendWhatsApp: "WhatsApp ରେ ପଠାନ୍ତୁ",
    switchPrompt: "ଭାଷା",
    backLink: "GharCall ଖୋଲନ୍ତୁ",
    quickLabel: "କିମ୍ବା ଗୋଟିଏ ବଟନ୍ ଦବାନ୍ତୁ",
    quickReplies: [
      "ମୁଁ ଆଜିର ଔଷଧ ଖାଇସାରିଛି",
      "ଆଜି ରାତିରେ ଫୋନ୍ କରିବେ",
      "ମୁଁ ଭଲ ଅଛି, ଚିନ୍ତା କରନ୍ତୁ ନାହିଁ",
    ],
  },
  "as-IN": {
    greeting: (name) => `নমস্কাৰ ${name}! আজি আপোনাৰ দিনটো কেনে গ'ল? কওক।`,
    listenBtn: "বাৰ্তা শুনক",
    tapSpeak: "টিপি কওক",
    tapStop: "ৰখাবলৈ টিপক",
    processing: "মনোযোগেৰে শুনি আছোঁ…",
    savedTitle: "আপোনাৰ বাৰ্তা সংৰক্ষিত হ'ল!",
    savedAck: "ধন্যবাদ! আপোনাৰ বাৰ্তা পঠাবলৈ সাজু।",
    sendWhatsApp: "WhatsApp ত পঠাওক",
    switchPrompt: "ভাষা",
    backLink: "GharCall খোলক",
    quickLabel: "বা এটা বুটাম টিপক",
    quickReplies: [
      "মই আজিৰ দৰব খালোঁ",
      "আজি ৰাতি ফোন কৰিব",
      "মই ভালে আছোঁ, চিন্তা নকৰিব",
    ],
  },
};

export function getParentCopy(languageCode: string): ParentLocaleCopy {
  return COPY_BY_LANG[languageCode] ?? DEFAULT_COPY;
}

export const PARENT_LANG_CODES = Object.keys(COPY_BY_LANG);

# GharCall — Never miss a call home

> **Sarvam AI Year-End Hackathon 2026 · Track: Resolution 06 — Call Family More**  
> **Live Demo:** https://gharcall.vercel.app/ · **Demo Video (narrated by Bulbul v4 Flash!):** https://gharcall.vercel.app/gharcall-demo.mp4 · **12+ Indian Languages** · Strictly **₹0 to run**.

![GharCall Stack](https://img.shields.io/badge/Sarvam%20AI-8%20Products-C8552E?style=flat-square)
![Languages](https://img.shields.io/badge/Indian%20Languages-12%2B%20Voice%20%2F%2017%20Text-D98A1F?style=flat-square)
![Cost](https://img.shields.io/badge/Hosting%20%26%20DB-%E2%82%B90%20Free%20Tier-2F6F5E?style=flat-square)
![Next.js](https://img.shields.io/badge/Next.js-16%20App%20Router-1F1916?style=flat-square)

---

## Why GharCall?

Most "call family more" reminders fail because they are dumb alarms. When students or engineers finally call home after a long week, they speak across Telugu, Hindi, Tamil, Kannada, Bengali, Marathi, or Hinglish code-mixing — and forget half the important details: *whose BP tablets are running low, when the checkup is, what parcel Dadi mentioned, or what to ask next time.*

**GharCall** only truly works because of **Sarvam AI's sovereign Indic stack**:

| Sarvam Product | Model / Endpoint | Role in GharCall |
| :--- | :--- | :--- |
| **Saaras v4** | `POST /speech-to-text` (`saaras:v4`) | Transcribes 22 Indian languages & code-mixed voice notes (`codemix`, `transcribe`, `translate`, `translit`, `verbatim`) — verified `458 ms` round-trip Telugu. |
| **Dictate v1** | `POST /v2/dictate` (`dictate-v1-2026-11-11`) | Strips fillers (`"uh"`, `"um"`), formats dosages as digits (`"forty"` → `40`), protects Indian medicine & family spellings via custom `vocabulary` + `style.rules` (`382–725 ms`), and displays `heard → wrote` corrections. |
| **Sarvam 105B** | `POST /v2/chat/completions` (`sarvam-105b-conversations`) | Extracts structured Memory Cards: summary, health mentions, open promises, dates, mood, and warm next-call talking points (`282 ms`, 0 reasoning tokens). |
| **Token Factory** | `POST /v2/chat/completions` & `/v2/embeddings` (`gemma4`, `qwen38-27b`, `glm5.3-flash`, `embeddinggemma-2`) | Open-weight model extraction selector (`475–636 ms`) **plus** cross-lingual semantic search across Telugu/Hindi/Tamil/Kannada/English memories (`322 ms`, 768-dim). |
| **Sarvam Prism** | `POST /v2/systemone` (`sarvam-prism`) | Computes calibrated `call_today` probabilities, urgency scores, and top reach-out reasons per family member (`176 ms`, 0 output tokens). |
| **Mayura v1 + Sarvam Translate** | `POST /translate` (`mayura:v1`, `sarvam-translate:v1`) | Side-by-side comparison of warm colloquial speech vs. formal textbook translation across Indian languages (`822–1464 ms`). |
| **Bulbul v4 Flash** | `POST /text-to-speech` (`bulbul:v4-flash`, `bulbul:v3` fallback) | Expressive WAV Voice Postcards & spoken digests using verified regional persona voices across 12 languages including Assamese (`993 ms`). |
| **Sarvam Vision** | `POST /doc-ai/v1/job/parse` (`sarvam-vision`) | Reads handwritten prescriptions, grocery lists, and wedding invites, turning them into checklists & spoken digests (`~2 s` end-to-end). |

---

## Live Product Showcase

| Call Circle & Sarvam Prism (`176 ms`) | Voice Memory Log (`Saaras v4` + `Dictate v1` + `105B`) |
| :---: | :---: |
| ![Call Circle with Sarvam Prism](docs/screenshots/call-circle.webp) | ![Voice Log extraction](docs/screenshots/voice-log.webp) |

| Warm `Mayura v1` vs Formal + `Bulbul v4 Flash` | Family Vault & Printable Bilingual Keepsakes |
| :---: | :---: |
| ![Voice Postcard Studio](docs/screenshots/voice-postcard.webp) | ![Family Vault Stories](docs/screenshots/family-vault.webp) |

<p align="center">
  <img src="docs/screenshots/parent-mode.webp" alt="Zero-login elder-friendly Parent Tap & Speak Mode across 12 Indian languages" width="320" /><br />
  <em>Zero-login <code>/parent</code> Tap &amp; Speak Mode — 12 Indian languages, giant 144px mic button, 3 one-tap quick replies &amp; WhatsApp reply</em>
</p>

> Watch the **[96-second narrated demo video](https://gharcall.vercel.app/gharcall-demo.mp4)** — voiced entirely by Sarvam's own `bulbul:v4-flash` (`aparna_en_companion` + live `kavitha_te_conversation` Telugu postcard!).

---

## Human-First vs AI-Bot Callers

Why didn't we add a paid automated calling bot to replace your voice? Because **Resolution 06 is *Call Family More*, not *outsource calling Amma to a robot*.** GharCall keeps *you* calling home — giving elders a zero-login **`/parent` Tap & Speak** link on WhatsApp while turning every real call into searchable memories, clean `Dictate v1` medicine notes, open promises, `.ics` reminders, and warm `bulbul:v4-flash` voice postcards.

---

## Architecture

```mermaid
flowchart LR
    U[Browser / Mobile Mic & Camera] --> UI[Next.js App Router UI]
    UI --> API[Secure Server API Routes]
    API --> STT[Saaras v4 STT]
    API --> DIC[Dictate v1 Medical Cleanup]
    API --> LLM[Sarvam 105B + Token Factory]
    API --> PR[Sarvam Prism Decisions]
    API --> TR[Mayura v1 + Translate]
    API --> TTS[Bulbul v4 Flash TTS]
    API --> DOC[Sarvam Vision Doc AI]
    UI <--> LS[(Browser localStorage\nZero DB Cost)]
```

- **Zero API key leakage:** All Sarvam requests go through server-side Next.js routes (`/api/*`). Optional session BYOK keys are held purely in React RAM (never saved to `localStorage`, cookies, or logs).
- **12+ Indian languages with verified `bulbul:v4-flash` regional voices:** Hindi (`hi-IN`), Telugu (`te-IN`), Tamil (`ta-IN`), Kannada (`kn-IN`), Malayalam (`ml-IN`), Bengali (`bn-IN`), Marathi (`mr-IN`), Gujarati (`gu-IN`), Punjabi (`pa-IN`), Odia (`od-IN`), Assamese (`as-IN`), and Indian English (`en-IN`) — plus formal translation support for Sanskrit, Nepali, Maithili, Konkani, and Urdu (**17 languages total**).
- **Extra craft features:** Zero-login elder-friendly **`/parent` Tap-and-Speak Mode** across **12 Indian languages** (giant 144px mic button, spoken greeting & confirmation, 1-tap WhatsApp invite & copy-link modal right on each Call Circle card), cross-lingual **`embeddinggemma-2` AI Search** in the Family Vault, expandable **Sarvam Prism** calibrated reason-probability bars, one-click RFC 5545 **`.ics` Call-Home reminders** with embedded talking points, installable mobile **PWA**, and printable XSS-safe **bilingual Family Story Keepsake Cards**.
- **Transparent Demo Mode:** Without an API key, GharCall honestly displays **`Sample Preview`** badges so judges can explore every workflow immediately with realistic Indian family data. Add a free `SARVAM_API_KEY` from [indus.sarvam.ai](https://indus.sarvam.ai/) to switch every flow to **`Live Sarvam API`**.
- **Strict Credit Protection:** Audio capped at 30s / 8 MB, TTS capped at 600 chars, live per-model session call counter built into the API Status Drawer.

---

## Local Setup (2 minutes, ₹0)

```bash
git clone <your-repo-url>
cd gharcall
npm install

cp .env.example .env.local
# Add your free hackathon API key from https://indus.sarvam.ai/ to .env.local:
# SARVAM_API_KEY=your_key_here

npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Free Deployment (Vercel Hobby)

1. Push this repo to a **public** GitHub repository (make sure `.env.local` is ignored).
2. Import the repo at [vercel.com/new](https://vercel.com/new) (Hobby tier — ₹0, no card required).
3. Add environment variable `SARVAM_API_KEY` in Project Settings → Environment Variables.
4. Click **Deploy**.

## Privacy & Cost Design

- No database, no authentication fees, no paid third-party APIs.
- All personal contacts, call notes, promises, and stories stay inside your browser's `localStorage`, with one-click **Export JSON** and **Reset Demo**.
- Error handlers redact API keys and cap file/character sizes.

## Build Verification

```bash
node --test tests/*.test.mjs
npm run lint
npm run build
```

Built during **Sarvam AI Year-End Hackathon (Dec 25 – Dec 30, 2026)**.

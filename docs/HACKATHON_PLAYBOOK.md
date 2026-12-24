# GharCall — Winning Playbook (₹0 Spend, Max Score)

## 1. Zero-Cost Setup Checklist (Do Right Now — Day 1, Dec 25)

1. **Claim your free 1,000 credits & API key (₹0):**
   - Go to https://indus.sarvam.ai/ and sign in with your Luma-registered email.
   - Generate a free API key and paste it into `gharcall/.env.local` as `SARVAM_API_KEY=...` (NEVER commit `.env.local`!).
   - Alternatively, test inside the app by opening the bottom-left **Sample Preview / API Drawer** and pasting it into the session-only RAM field.
2. **Create a public GitHub repo & sign in to `gh` (₹0):**
   - Run `gh auth login` in terminal (or create `gharcall` on github.com as **Public**).
   - Commit Day 1 work immediately and push!
3. **Register on the Hackathon Leaderboard wall:**
   - Submit **Started (5 pts)** update once your public repo exists and has a live Sarvam API call verified.
4. **Join Sarvam AI Discord:** https://discord.com/invite/5rAsykttcs — watch for final submission portal link & exact track numbering!

---

## 2. Leaderboard Maximization (10% of Final Score)

| Action | Points | Exact Plan |
| :--- | :---: | :--- |
| **Build Streak (5 days)** | `15 pts` (`3 × 5`) | Push 1 genuine meaningful commit each IST day: **Dec 25, Dec 26, Dec 27, Dec 28, Dec 29**. |
| **Started Stage** | `5 pts` | Public repo + first live Sarvam API call verified (Dec 25). |
| **Building Stage** | `15 pts` | Core features live on free Vercel URL + 30s demo clip (Dec 26–27). |
| **Shipped Stage** | `25 pts` | Full README, live link, 90s demo video, final submission (Dec 29). |
| **Social Posts (×2)** | `20 pts` (`10 × 2`) | Post 2 real build updates on X tagging `@SarvamForDevs` + `#SarvamYearEndHackathon` and submit links on the hackathon wall. |
| **Product Feedback** | `10 pts` | Submit genuine latency/edge-case notes from testing `saaras:v4`, `bulbul:v4-flash`, `sarvam-105b`, `sarvam-prism`, `mayura:v1`, and `sarvam-vision` using your registered Luma email. |
| **Multi-Product Bonus** | High | GharCall genuinely integrates **6 distinct Sarvam products** in one cohesive user flow! |

### Suggested 5-Day Commit Roadmap (Dec 25 – Dec 29)
- **Dec 25 (Day 1):** Initial GharCall scaffold — Call Circle, 6 Sarvam API proxy routes, warm editorial UI, README.
- **Dec 26 (Day 2):** Live API smoke tests across all 6 models with real key; tune `bulbul:v4-flash` persona names & `sarvam-prism` prompt wording from real responses; record real demo clips.
- **Dec 27 (Day 3):** Add editable Memory Card fields + WhatsApp call-reminder ICS calendar export (free client-side `.ics` download!).
- **Dec 28 (Day 4):** Polish mobile UX, Indic font rendering, accessibility pass, and deploy free to Vercel Hobby.
- **Dec 29 (Day 5):** Record 90-second demo video, attach real live screenshots to README, post #2 on X, submit Product Feedback form, and submit final entry well before midnight!

---

## 3. Two Ready-to-Post X Drafts (Authentic, Max Engagement)

### Post 1 (Day 1–2 — Started / Building)
> Day 1 of #SarvamYearEndHackathon — building **GharCall** (Track: Call Family More)
>
> We all say "I'll call Amma tonight", then get buried in labs & forget the small stuff she told us in Telugu/Hindi.
>
> Wiring **6 @SarvamForDevs products** into one warm web app:
> - `saaras:v4` for code-mixed voice notes
> - `sarvam-105b` for health/promise extraction
> - `sarvam-prism` for call-urgency probabilities
> - `mayura:v1` vs formal translate
> - `bulbul:v4-flash` voice postcards
> - `sarvam-vision` for handwritten slips
>
> Repo: `<YOUR_GITHUB_URL>`
> What's the one thing you always forget to ask when you call home?

### Post 2 (Day 4–5 — Shipped + Video Clip)
> Shipped **GharCall** for #SarvamYearEndHackathon @SarvamForDevs!
>
> Watch a 30s Telugu voice note turn into:
> 1. Health & promise checklist (`saaras:v4` + `sarvam-105b`)
> 2. Calibrated "Call Today: 94%" score (`sarvam-prism`)
> 3. Warm spoken reply vs stiff textbook translation (`mayura:v1` + `bulbul:v4-flash`)
> 4. Handwritten prescription → spoken digest (`sarvam-vision`)
>
> ₹0 infra · 100% browser-local privacy · live demo: `<YOUR_VERCEL_URL>`
> Repo: `<YOUR_GITHUB_URL>`

*(Attach a 30–60s screen recording playing real Bulbul audio! Video posts get 5x more judge attention.)*

---

## 4. 90-Second Winning Demo Video Script

- **0:00–0:15 (Hook):** *"I live away from home for college. Every week I tell myself I'll call Amma more — then forget her BP refill date and Nanna's checkup. Meet GharCall."*
- **0:15–0:32 (Call Circle + Sarvam Prism):** Show the warm ivory dashboard, call streak, open promises, and click **Score with Prism** → highlight calibrated probabilities from `/v2/systemone`.
- **0:32–0:52 (Voice Log: Saaras v4 + Sarvam 105B):** Record/play a real Telugu/Hindi code-mixed clip → show live transcription → extract Memory Card (health mention, promise, next-call topics) → save to Vault.
- **0:52–1:12 (Postcard Studio: Mayura v1 vs Formal + Bulbul v4 Flash):** Type *"Sorry Amma, stuck in lab late tonight..."* → hit **Translate & Compare** → highlight the warmth difference → hit **Synthesize Voice** → play **real Bulbul WAV audio** loudly → click **Share on WhatsApp**.
- **1:12–1:25 (Scan Note: Sarvam Vision):** Upload a handwritten list/prescription photo → extract items → play spoken digest in mother tongue.
- **1:25–1:30 (Close):** *"Six Sarvam AI products, ₹0 to host, private in your browser — so you never miss a call home."*

---

## 5. Product Feedback Notes Template (Fill with Real Observations After Live Testing!)

Track these during Day 2 live testing so your +10 pts feedback form is genuinely valuable to Sarvam engineers:
- Exact latency observed per endpoint (`saaras:v4`, `bulbul:v4-flash`, `sarvam-105b`, `sarvam-prism`, `mayura:v1`, `sarvam-vision`).
- Any schema or doc mismatches (e.g., `bulbul:v4-flash` speaker catalog discoverability / REST vs WebSocket param naming).
- Code-mixing accuracy on your real Telugu/Hindi voice clip.
- How `sarvam-prism` calibrated probabilities behaved on borderline family reminders.

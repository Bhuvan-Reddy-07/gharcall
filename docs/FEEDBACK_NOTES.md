# Sarvam AI Product Feedback Notes (Ready for Tally Form +10 pts)

> Submit these real, verified engineering observations from building **GharCall** to:  
> https://tally.so/r/EqK2bo *(use your Luma-registered email to earn +10 leaderboard pts!)*

## Live Benchmarks Measured on Dec 25, 2026 (`00:22 IST`)

| Product | Endpoint | Model | Status | Latency | Notes |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **Sarvam Prism** | `POST /v2/systemone` | `sarvam-prism` | `200` | **176 ms** | Super fast! `0` output tokens, clean calibrated `noul`/`score`/`choice` probabilities with `legend` + `confidence`. |
| **Sarvam 105B (Conversations)** | `POST /v2/chat/completions` | `sarvam-105b-conversations` | `200` | **282 ms** | Crisp, accurate JSON (`98` total tokens, `0` reasoning tokens). Huge win over base `sarvam-105b` for structured extraction! |
| **Saaras v4** | `POST /speech-to-text` | `saaras:v4` | `200` | **458 ms** | Round-trip Telugu `codemix` nailed `అమ్మా, రేపు సాయంత్రం 7:00 గంటలకు call చేస్తాను.` accurately! |
| **Sarvam Translate** | `POST /translate` | `sarvam-translate:v1` | `200` | **822 ms** | Clean formal Telugu register. |
| **Bulbul v3** | `POST /text-to-speech` | `bulbul:v3` | `200` | **993 ms** | Generated clean 24kHz Telugu WAV (`200 KB`). |
| **Mayura v1** | `POST /translate` | `mayura:v1` | `200` | **1,464 ms** | Natural, warm colloquial Telugu-English code-mixing (`అయ్యో అమ్మ, ఈ రాత్రి late-గా lab-లో చిక్కుకుపోయాను. రేపు 7 PM-కి call చేస్తాను!`). |
| **Sarvam Vision (Doc AI)** | `POST /doc-ai/v1/job/parse` | `digitise` | `201→200` | **302 ms start + ~2s poll** | Completed on first 2s poll! Clean `blocks` + `reading_order` + `bbox_norm`. |

## Concrete Developer Feedback & Improvement Suggestions
1. **`sarvam-105b` reasoning tokens & `content: null`:** On structured JSON extraction (`max_tokens: 450–1000`), `sarvam-105b` spent `999/1000` tokens in `reasoning_content` and returned `content: null` even with `reasoning_effort: "low"`. Documenting clearly when to pick `sarvam-105b-conversations` (0 reasoning tokens, 12x faster!) or supporting `response_format` / `thinking: disabled` will save developers tons of debugging & credits.
2. **`bulbul:v4-flash` speaker catalog discoverability & tag mismatch:** Expose a lightweight `GET /text-to-speech/voices` endpoint returning valid speaker IDs + language tags. Also note Odia uses `or` in `bulbul:v4-flash` speaker IDs (`rashmita_or_companion`) while `/translate` & BCP-47 use `od-IN` — a small doc callout prevents confusing 400 errors.
3. **Document AI results response nesting:** Docs excerpts occasionally show `pages` at the top level, whereas live `GET /doc-ai/v1/job/{id}/results` nests `pages` under `documents[0].pages[]`. Adding the full live `documents[]` example to the quickstart would save integration time.
4. **Strengths worth praising:** `sarvam-prism` (`176 ms`, calibrated `noul`/`score`/`choice`) is genuinely delightful and under-marketed — developers should hear more about it! `mayura:v1` code-mixed family warmth vs `sarvam-translate:v1` formal register is visibly impressive side-by-side.

---
summary: "An editorial-grade resume diagnostics, JD matching, and voice-enabled interview practice studio built with React 19, Express, MongoDB, Groq, and Gemini."
---

## The problem

Job seekers often work across disconnected tools: one to check ATS formatting, another to rewrite weak bullet points, and another to rehearse technical interviews. **Viva Mind** brings resume diagnostics, job-description alignment, and structured mock interviews into a single, distraction-free workspace.

## The product approach

Designed in a **Warm Editorial & Paper** aesthetic (`#FAF9F6` alabaster paper, `Newsreader` serif + `JetBrains Mono` typography, and high-contrast Charcoal dark mode), the studio is organized around three core workflows:

1. **Resume Review & ATS Studio:** Upload a PDF or paste resume text with an optional target role and job description. A hybrid engine blends deterministic ATS checks (sections, quantified metrics, action verbs, formatting, and keyword overlap) with AI critique—plus an inline STAR/XYZ bullet rewriter, a tailored cover letter generator, printable PDF reports, and cryptographic read-only share links (`/shared/:token`).
2. **Interview Practice Studio:** Generate 15 role-based or resume-grounded questions (5 Easy, 5 Medium, 5 Hard). Candidates can type or speak answers via **Groq Whisper** (`whisper-large-v3-turbo`) with a 2-minute timer, receive **SSE-streamed** grading with safe Markdown model answers, and trigger follow-up probing questions when a score falls below `7/10`.
3. **Archive & Version Diff:** Revisit saved critiques and transcripts in a single-call indexed archive, track progress with an animated score-trend chart, resume incomplete interviews, and compare any two resume versions side by side.

## Architecture: hardened API, hybrid AI, and code-split UI

The frontend uses **React 19**, **Vite**, **Framer Motion**, and **Lucide Icons** with route-level `React.lazy()` code-splitting (reducing the main entry bundle from `543 kB` to `191 kB`). The backend runs on **Node.js**, **Express**, and **MongoDB Atlas**.

```text
Resume flow:
React UI (SSE stream) -> Express (Helmet + Rate Limit + NoSQL Sanitizer + Auth)
                      -> Deterministic ATS Scorer + Groq LLM (Gemini fallback)
                      -> MongoDB Atlas (persisted JD Match + Share Token)

Interview flow:
React UI (Text / MediaRecorder) -> Express (/transcribe | /evaluate-stream | /follow-up)
                                -> Groq Whisper / Groq LLM (Gemini fallback)
                                -> MongoDB Atlas + localStorage auto-save
```

## Key engineering decisions

- **Deterministic + AI Hybrid ATS Scoring:** Rather than relying solely on an LLM to guess an ATS score, `atsScorer.js` deterministically scores sections, metrics density, strong action verbs, contact formatting, and JD keyword overlap, then blends it 65/35 with qualitative AI feedback.
- **Resilient Dual-Provider AI Pipeline:** Groq (`openai/gpt-oss-120b`, `qwen/qwen3.8-27b`, `openai/gpt-oss-20b`) serves as the low-latency primary provider with automatic fallback to Google Gemini (`gemini-2.5-flash`, `gemini-2.0-flash`).
- **Fast Single-Call Archive:** Compound `{ userId: 1, createdAt: -1 }` indexes, `.lean()` projections, and `$project` aggregations keep archive list loads around ~40 ms while fetching full critiques on demand.
- **Defense-in-Depth Security:** Added `helmet()`, origin-restricted CORS, tiered `express-rate-limit` rules, recursive `$`/`.` key stripping against NoSQL injection, `ObjectId` validation, and strict `userId` ownership checks on all user resources.

## What I learned

Shipping an AI product reliably is mostly systems work around the model: deterministic scoring to keep numbers grounded, SSE streaming and auto-save so long sessions feel responsive and resilient, and strict input sanitization and ownership boundaries around user data.

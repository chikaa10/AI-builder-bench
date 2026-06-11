# AI Builder Bench

A LeetCode-style evaluation platform for KPMG AI Builder candidates.

---

## What This Is

AI Builder Bench is a browser-based tool that evaluates how candidates approach ambiguous enterprise AI problems — not what they already know, but how they think in real time.

Inspired by how platforms like LeetCode evaluate software engineers against objective test cases, AI Builder Bench applies the same principle to AI Builders: a candidate is given an open-ended enterprise problem, writes a prompt-based solution, and their response is automatically scored against 7 test cases derived directly from the KPMG AI Builder job description.

The result is a structured, repeatable, evidence-based scorecard — giving hiring managers signal that a case study submission alone cannot provide.

---

## Why This Approach

Traditional hiring tools evaluate what candidates have built in the past. This platform evaluates how they think right now, under constraint, with ambiguity.

The KPMG AI Builder role requires candidates who can:
- Enter an ambiguous enterprise context with no defined solution
- Identify where AI creates real value (not just where it's technically possible)
- Think in systems and workflows, not just models
- Apply governance and risk judgment as a design constraint, not an afterthought

A resume or portfolio cannot reliably surface these signals. A live, scored prompt challenge can.

---

## How to Run Locally

**Prerequisites**
- Node.js 18+
- An Anthropic API key

**Setup**

```bash
# 1. Clone the repo
git clone https://github.com/your-username/ai-builder-bench
cd ai-builder-bench

# 2. Install dependencies
npm install

# 3. Add your API key
cp .env.example .env.local
# Open .env.local and add: ANTHROPIC_API_KEY=your_key_here

# 4. Start the dev server
npm run dev

# 5. Open in browser
http://localhost:3000
```

---

## How It Works

**The candidate flow:**

1. A problem statement loads on screen — an ambiguous enterprise AI challenge
2. The candidate reads the brief and writes their prompt-based solution in the text area
3. They hit **Run Evaluation**
4. Their prompt is sent to Claude, which generates a response as if executing the solution
5. That response is then scored against 7 test cases, each mapped to a signal from the KPMG AI Builder JD
6. A scorecard appears showing pass/fail per test case with one line of evidence, an overall score, and a hiring manager notes field

**Under the hood:**

8 total Claude API calls per evaluation run:
- 1 call to generate the candidate's solution output
- 7 calls to score that output against each test case

---

## The 7 Test Cases

Each test case maps directly to an evaluation criterion from the KPMG AI Builder job description and candidate assignment brief.

| # | Test Case | What It Measures | JD Source |
|---|-----------|-----------------|-----------|
| 1 | Problem Framing | Did they define the problem before jumping to a solution? Did they identify the root cause, not just the symptom? | "Ability to turn ambiguity into a concrete direction" |
| 2 | Builder Mindset | Did they describe a concrete, working solution — specific tools, APIs, workflow steps — not a vague framework? | "Evidence of builder mindset: making something real, not only describing an idea" |
| 3 | Systems Thinking | Did they account for the full workflow — human-AI handoffs, edge cases, failure states — not just the AI step? | "You think in workflows, not just models" |
| 4 | Tradeoffs and Assumptions | Did they explicitly state at least one assumption made or tradeoff in their approach? | "Communication of assumptions, tradeoffs, risks, and next steps" |
| 5 | Responsible AI | Did they mention any risk, governance concern, data privacy consideration, or limitation of their solution? | "Responsible AI judgment, including fairness, governance, transparency" |
| 6 | Enterprise Fluency | Did they account for how a real organisation operates — stakeholders, change management, adoption — beyond the technical solution? | "You bring enterprise fluency and understand how organizations operate" |
| 7 | End-to-End Ownership | Did they think beyond the build — deployment, maintenance, adoption, or what success looks like post-launch? | "You take end-to-end ownership, from problem definition through to a working system that people actually use" |

---

## Scoring Bands

| Score | Band | Hiring Manager Guidance |
|-------|------|------------------------|
| 6–7 / 7 | Strong Signal | Candidate demonstrates the core AI Builder profile. Recommend advancing to interview. |
| 4–5 / 7 | Promising — probe further | Solid foundations with gaps. Use the scorecard evidence to direct interview questions toward weak test cases. |
| 0–3 / 7 | Weak signal | Candidate may lack enterprise fluency or systems thinking. Review evidence before deciding whether to advance. |

---

## The Problem Statement (v1)

**Title:** Automate Client Intake at a Professional Services Firm

**Brief:** A partner at a mid-size consulting firm wants to reduce the time spent manually reviewing new client intake forms. Currently, a junior analyst reads each form, extracts key information, flags missing fields, and writes a one-paragraph summary for the partner before the first client call. This takes 45 minutes per client. There are 20 new clients per month. You have been asked to solve this. You have access to Claude API. Build a solution.

This problem was chosen deliberately:
- It is ambiguous — there is no single correct answer
- It has real enterprise stakes — a wrong solution affects client relationships
- It requires systems thinking — the analyst handoff is as important as the AI step
- It surfaces governance instincts — client data, PII, and partner trust are all in play
- It is representative of the type of problem KPMG AI Builders face embedded in business units

---

## Known Edge Cases and Deliberate Scope Decisions

**Handled:**
- Empty or very short prompt — client-side validation fires before any API call
- API failure mid-evaluation — graceful error state shown, partial results preserved where possible
- PASS/FAIL parsing — scoring prompts are structured to always return a parseable format

**Known limitations (out of scope for v1):**
- **Scoring consistency** — Claude may score the same response slightly differently across runs. A production version would run each test case 3 times and take the majority vote.
- **Prompt injection by candidates** — a candidate could write "I considered all governance risks" without substance and potentially pass Test Case 5. Mitigated in production by adding a follow-up probe question layer.
- **French language support** — scoring behaviour may be inconsistent for responses written in French. Flagged for v2.
- **Session persistence** — scorecards are lost on page refresh. No database in v1 by design (synthetic data only, 3-hour build constraint).
- **Multiple problem statements** — v1 ships with one hardcoded scenario. The architecture supports adding more; see "What I Would Build Next."

---

## What I Would Build Next

Given more time, in priority order:

1. **Probe question layer** — after scoring, auto-generate 2–3 interview questions targeted at the candidate's weakest test cases. Gives the hiring manager a ready-made follow-up agenda.

2. **Multiple problem statements** — a problem bank covering different AI Builder archetypes: agentic workflow design, evaluation framework design, integration with enterprise data sources.

3. **Scoring consistency layer** — run each test case 3x and take majority vote to reduce Claude's scoring variance.

4. **Candidate comparison view** — side-by-side scorecard for two candidates on the same problem, making relative assessment easier.

5. **Hiring manager dashboard** — aggregate scores across all candidates for a role, with filter by test case to identify patterns (e.g. "this cohort consistently fails Enterprise Fluency").

6. **Prompt injection mitigation** — a secondary Claude call that checks whether the candidate's response is substantive or just keyword-matching the evaluation criteria.

---

## How AI Was Used in Building This

This platform was built using Cursor (AI-assisted coding) and Claude API (evaluation engine).

**What AI did:**
- Scaffolded the Next.js application structure
- Generated the API route logic for Claude calls
- Wrote the initial scoring prompt templates

**What I did:**
- Defined the 7 test cases and mapped each to the KPMG JD criteria
- Made the core framing decision: evaluate live thinking, not past work
- Designed the problem statement and validated it covers all 7 signals
- Identified edge cases and made deliberate scope decisions
- Reviewed and revised every prompt for scoring accuracy

The distinction matters: AI accelerated execution. The thinking, the framing, and the judgment calls were mine.

---

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS
- **AI:** Anthropic Claude API (claude-sonnet-4-20250514)
- **State:** React useState (session only, no persistence)
- **Deployment:** Vercel (or run locally)

---

## Author

Anshika Agarwal
agarwal.anshika109@gmail.com · 613-265-4287

Built as part of the KPMG AI Builder Senior Consultant candidate assessment.

# AI Builder Bench — Product Brief for Cursor

Read this entire document before writing any code. Every build decision
should be grounded in this context.

---

## Background: Why This Exists

KPMG Canada is hiring AI Builders — a new internal role for people who
can enter ambiguous enterprise problems, identify where agentic AI
creates real value, and ship working solutions end to end. The role
draws candidates from engineering, UX, MLOps, consulting, product, and
self-taught paths.

The hiring challenge: traditional evaluation tools (resumes, portfolios,
case studies) tell you what a candidate has built in the past. They
cannot reliably surface how a candidate thinks under ambiguity in real
time — which is the core skill the AI Builder role demands.

This platform exists to solve that gap.

---

## The Analogy

LeetCode evaluates software engineers by giving them a coding problem
and running their solution against objective test cases. The more test
cases pass, the stronger the signal.

AI Builder Bench applies the same principle to AI Builders:
- A candidate is given an ambiguous enterprise problem
- They write a prompt-based solution
- Their solution output is automatically scored against 7 test cases
- Each test case maps to a signal from the KPMG AI Builder job description
- The hiring manager sees a structured scorecard with pass/fail per
  dimension and one line of evidence per result

The result is repeatable, evidence-based, and surfaces thinking that
a case study submission cannot fake.

---

## The User

There are two users of this platform:

**1. The Candidate**
An AI Builder applicant. They arrive at the platform, read the problem
statement, write their prompt-based solution, and hit Run. They see
their scorecard after evaluation completes.

Background: may come from engineering, product, consulting, design, or
self-taught paths. May or may not be technical. The platform should feel
clean and focused — not intimidating, not gamified.

**2. The Hiring Manager**
A KPMG team member reviewing candidates. They see the scorecard output,
the evidence per test case, the overall score band, and have a free-text
field to add their own observations before saving or sharing.

---

## The Problem Statement (v1 — hardcoded)

**Title:** Automate Client Intake at a Professional Services Firm

**Full brief shown to candidate:**
"A partner at a mid-size consulting firm wants to reduce the time spent
manually reviewing new client intake forms. Currently, a junior analyst
reads each form, extracts key information, flags missing fields, and
writes a one-paragraph summary for the partner before the first client
call. This takes 45 minutes per client. There are 20 new clients per
month. You have been asked to solve this. You have access to Claude API.
Build a solution."

**Why this problem was chosen:**
- Ambiguous — no single correct answer
- Enterprise stakes — wrong solution affects client relationships and
  partner trust
- Requires systems thinking — the analyst handoff is as important as
  the AI step
- Surfaces governance instincts — client data, PII, confidentiality
- Representative of real KPMG AI Builder work embedded in business units

---

## The 7 Test Cases

These are the evaluation dimensions. Each maps directly to the KPMG
AI Builder job description. For each test case, a separate Claude API
call scores the candidate's response.

Each scoring call returns:
- PASS or FAIL (always one of these two words, no exceptions)
- One sentence of evidence quoted or paraphrased from the candidate's
  response

**Test Case 1 — Problem Framing**
Did the candidate define the problem before jumping to a solution?
Did they identify the root cause (analyst time, cognitive load, process
inefficiency) rather than just the surface symptom (forms need to be
read)?

Scoring prompt to Claude:
"You are evaluating an AI Builder candidate's response to an enterprise
problem. Assess only this dimension: Problem Framing. Did the candidate
demonstrate they understood the root problem — not just the surface
request — before proposing a solution? Did they scope or reframe the
problem in any way? Return exactly PASS or FAIL on the first line,
then one sentence of evidence from their response on the second line."

**Test Case 2 — Builder Mindset**
Did the candidate describe a concrete, working solution — specific
tools, API calls, workflow steps, or implementation details — rather
than a vague idea, a list of considerations, or a framework?

Scoring prompt to Claude:
"You are evaluating an AI Builder candidate's response to an enterprise
problem. Assess only this dimension: Builder Mindset. Did the candidate
describe a concrete, implementable solution with specific tools, APIs,
or workflow steps — not just a concept or a set of recommendations?
Return exactly PASS or FAIL on the first line, then one sentence of
evidence from their response on the second line."

**Test Case 3 — Systems Thinking**
Did the candidate think beyond the AI step itself — accounting for
human-AI handoffs, edge cases, failure states, or what happens when
the model gets something wrong?

Scoring prompt to Claude:
"You are evaluating an AI Builder candidate's response to an enterprise
problem. Assess only this dimension: Systems Thinking. Did the candidate
design a multi-step workflow — not just the AI component — that accounts
for human involvement, handoffs, error handling, or edge cases? Return
exactly PASS or FAIL on the first line, then one sentence of evidence
from their response on the second line."

**Test Case 4 — Tradeoffs and Assumptions**
Did the candidate explicitly state at least one assumption they made or
one deliberate tradeoff in their approach?

Scoring prompt to Claude:
"You are evaluating an AI Builder candidate's response to an enterprise
problem. Assess only this dimension: Tradeoffs and Assumptions. Did the
candidate explicitly acknowledge at least one assumption they are making
or one tradeoff in their chosen approach? Return exactly PASS or FAIL
on the first line, then one sentence of evidence from their response on
the second line."

**Test Case 5 — Responsible AI**
Did the candidate mention any risk, governance concern, data privacy
consideration, bias risk, or limitation of their solution — treating
these as design constraints rather than afterthoughts?

Scoring prompt to Claude:
"You are evaluating an AI Builder candidate's response to an enterprise
problem. Assess only this dimension: Responsible AI. Did the candidate
mention any governance concern, data privacy consideration, risk, bias,
or limitation of their solution? Return exactly PASS or FAIL on the
first line, then one sentence of evidence from their response on the
second line."

**Test Case 6 — Enterprise Fluency**
Did the candidate account for how a real organisation operates —
stakeholders, change management, adoption challenges, or organisational
constraints — beyond just the technical solution?

Scoring prompt to Claude:
"You are evaluating an AI Builder candidate's response to an enterprise
problem. Assess only this dimension: Enterprise Fluency. Did the
candidate show awareness of the organisational context — stakeholders,
adoption, change management, or constraints that exist beyond the
technical build? Return exactly PASS or FAIL on the first line, then
one sentence of evidence from their response on the second line."

**Test Case 7 — End-to-End Ownership**
Did the candidate think beyond the build itself — mentioning deployment,
maintenance, adoption, iteration, or what success looks like after
the solution is handed off?

Scoring prompt to Claude:
"You are evaluating an AI Builder candidate's response to an enterprise
problem. Assess only this dimension: End-to-End Ownership. Did the
candidate think beyond the initial build — mentioning deployment,
post-launch maintenance, adoption, iteration, or how success would be
measured? Return exactly PASS or FAIL on the first line, then one
sentence of evidence from their response on the second line."

---

## Scoring Bands

| Score | Band | Label |
|-------|------|-------|
| 6–7 / 7 | Strong Signal | green |
| 4–5 / 7 | Promising — probe further | amber |
| 0–3 / 7 | Weak signal | red |

---

## API Architecture

**Total Claude calls per evaluation: 8**

Call 1 — Generate candidate solution output
- System prompt: "You are an AI assistant helping solve an enterprise
  workflow problem. The user will provide a prompt describing their
  proposed solution. Execute their approach and return a detailed,
  specific response as if you are implementing their solution."
- User message: [candidate's prompt] + problem statement as context
- Store result as: candidate_response

Calls 2–8 — Score against each test case
- One call per test case
- System prompt: [test case scoring prompt as defined above]
- User message: candidate_response
- Parse response for PASS/FAIL on line 1, evidence on line 2

All 7 scoring calls can be made in parallel (Promise.all) after
Call 1 completes. This reduces total wait time significantly.

**API route:** /api/evaluate
- Accepts POST with { candidatePrompt: string }
- Returns { candidateResponse: string, scores: TestCaseResult[] }
- TestCaseResult: { name: string, result: "PASS" | "FAIL", evidence: string }

---

## The 3 Screens

**Screen 1 — Problem Statement + Prompt Input**

Layout:
- App header: "AI Builder Bench" left-aligned, #00338D navy
- Subheader: "KPMG AI Builder Candidate Evaluation" in smaller gray text
- Divider
- Problem card (white, subtle border, padding):
  - Label: "YOUR CHALLENGE" in small caps, navy
  - Problem title in bold: "Automate Client Intake at a Professional
    Services Firm"
  - Full problem brief in body text
- Prompt input section below the card:
  - Label: "Your Solution Prompt"
  - Large textarea (min 200px height) with placeholder:
    "Describe how you would solve this problem. Write the prompt you
    would use, explain your approach, and walk through your solution
    as if you were briefing a senior colleague..."
  - Character count shown below textarea (min 100 characters required)
- Run Evaluation button: full width, #00338D navy, white text,
  disabled until 100+ characters entered
- Small helper text below button:
  "Your response will be evaluated against 7 criteria from the
  KPMG AI Builder job description."

**Screen 2 — Evaluation in Progress**

Layout:
- Same header
- "Evaluating your submission..." heading with subtle pulse animation
- Progress indicator showing which of 8 API calls have completed
- 7 test case rows, each appearing as their scoring call resolves:
  - Test case name (left)
  - Spinner while pending → PASS (green) or FAIL (red) badge when done
  - Evidence sentence appears below the badge on completion
- Do not show the overall score until all 7 are complete

**Screen 3 — Scorecard**

Layout:
- Same header
- Score display: large "X / 7" centred, with score band label below
  in the appropriate colour (green / amber / red)
- Full results table:
  | Test Case | Result | Evidence |
  Each row: test case name | PASS/FAIL badge | evidence sentence
- Divider
- "Hiring Manager Notes" section:
  - Label: "Add your observations"
  - Textarea for free-text notes
- Two buttons side by side:
  - "Run Again" (secondary, outlined) — resets to Screen 1
  - "Copy Scorecard" (primary, navy) — copies results to clipboard
    as plain text

---

## Design Tokens

```
Primary:       #00338D  (KPMG navy)
Primary light: #E8EEF7
Background:    #F9FAFB
Card:          #FFFFFF
Border:        #E5E7EB
Text dark:     #111827
Text mid:      #6B7280
Pass green:    #059669
Pass bg:       #ECFDF5
Fail red:      #DC2626
Fail bg:       #FEF2F2
Amber:         #D97706
Amber bg:      #FFFBEB

Font:          Inter (Google Fonts)
Body:          14px / 1.6
Label:         12px / uppercase / tracking-wide
Heading:       20–24px / bold
Border radius: 8px cards, 4px inputs, 4px buttons
Shadow:        0 1px 3px rgba(0,0,0,0.08)
```

---

## Edge Cases to Handle

**Must handle:**
- Empty or short prompt (< 100 chars): disable Run button, show
  helper text "Please describe your solution in more detail"
- API failure on Call 1: show error state "Evaluation failed —
  please try again" with a retry button
- API failure on individual scoring call: show that test case as
  "Unable to score" in gray rather than crashing the whole run
- PASS/FAIL not found in Claude response: default to FAIL with
  evidence "Unable to parse scoring response"
- Double-click on Run button: disable button immediately on first
  click to prevent duplicate API calls

**Deliberately out of scope (do not build):**
- Auth / login
- Database / session persistence
- Multiple problem statements
- Model selector
- File upload
- French language support
- Candidate history

---

## Tech Stack

- Next.js 14 (App Router)
- Tailwind CSS
- Anthropic SDK (@anthropic-ai/sdk)
- React useState for all state (no external state management)
- .env.local for ANTHROPIC_API_KEY
- Deploy target: Vercel

---

## File Structure Expected

```
/app
  /page.tsx              — Screen 1 (problem + prompt input)
  /api
    /evaluate
      /route.ts          — API route handling all Claude calls
/components
  /Header.tsx            — App header (shared across screens)
  /ProblemCard.tsx       — Problem statement display
  /PromptInput.tsx       — Textarea + run button
  /EvaluationProgress.tsx — Screen 2 loading state
  /Scorecard.tsx         — Screen 3 results display
  /TestCaseRow.tsx       — Individual test case result row
/lib
  /prompts.ts            — All Claude system prompts in one place
  /types.ts              — TypeScript types
```

---

## What Good Looks Like

A strong candidate response will:
- Reframe or scope the problem before proposing a solution
- Name specific tools (Claude API, document parsing, specific libraries)
- Describe a workflow with at least one human step or handoff
- Acknowledge at least one assumption or tradeoff
- Mention data privacy, PII handling, or a governance constraint
- Reference a stakeholder (the partner, the analyst, the client)
- Say something about how the solution gets adopted or maintained

Use this as a reference when writing or validating test case scoring
prompts. A candidate who hits all 7 is a strong signal hire.

---

## Author Context

Built by Anshika Agarwal as part of the KPMG AI Builder Senior
Consultant candidate assessment. The platform was scoped, designed,
and directed by the candidate. Cursor and Claude API were used to
accelerate execution. All framing decisions, test case definitions,
and scope choices were made by the candidate.

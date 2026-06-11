# AI Builder Bench — Technical Skill Document

This document covers every technical decision, pattern, and
implementation detail Cursor needs to build this platform correctly.
Read this alongside PRODUCT_BRIEF.md before writing any code.

---

## Project Initialisation

```bash
npx create-next-app@latest ai-builder-bench \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --no-src-dir \
  --import-alias "@/*"

cd ai-builder-bench
npm install @anthropic-ai/sdk
```

---

## Environment Variables

Create `.env.local` in the project root:

```
ANTHROPIC_API_KEY=your_key_here
```

Create `.env.example` for the repo:

```
ANTHROPIC_API_KEY=your_anthropic_api_key_here
```

Never expose the API key on the client side. All Claude calls must
go through the Next.js API route — never called directly from
the browser.

---

## TypeScript Types

`/lib/types.ts`

```typescript
export type TestCaseResult = {
  name: string
  result: "PASS" | "FAIL" | "ERROR"
  evidence: string
}

export type EvaluationResponse = {
  candidateResponse: string
  scores: TestCaseResult[]
  totalScore: number
  scoreBand: "strong" | "promising" | "weak"
}

export type EvaluationRequest = {
  candidatePrompt: string
}

export type AppScreen = "input" | "evaluating" | "scorecard"

export type TestCase = {
  id: number
  name: string
  scoringPrompt: string
}
```

---

## Claude Prompts

Keep all prompts in one file. Never hardcode them inline.

`/lib/prompts.ts`

```typescript
export const CANDIDATE_SYSTEM_PROMPT = `You are an AI assistant 
helping solve an enterprise workflow problem. The user will provide 
a prompt describing their proposed solution. Execute their approach 
and return a detailed, specific response as if you are implementing 
their solution. Be concrete — name tools, steps, and outputs.`

export const PROBLEM_CONTEXT = `Problem: A partner at a mid-size 
consulting firm wants to reduce the time spent manually reviewing 
new client intake forms. Currently, a junior analyst reads each 
form, extracts key information, flags missing fields, and writes 
a one-paragraph summary for the partner before the first client 
call. This takes 45 minutes per client. There are 20 new clients 
per month.`

export const TEST_CASES = [
  {
    id: 1,
    name: "Problem Framing",
    scoringPrompt: `You are evaluating an AI Builder candidate's 
response to an enterprise problem. Assess only this dimension: 
Problem Framing. Did the candidate demonstrate they understood 
the root problem — not just the surface request — before proposing 
a solution? Did they scope or reframe the problem in any way? 
Return exactly PASS or FAIL on the first line, then one sentence 
of evidence from their response on the second line. No other text.`
  },
  {
    id: 2,
    name: "Builder Mindset",
    scoringPrompt: `You are evaluating an AI Builder candidate's 
response to an enterprise problem. Assess only this dimension: 
Builder Mindset. Did the candidate describe a concrete, 
implementable solution with specific tools, APIs, or workflow 
steps — not just a concept or a set of recommendations? Return 
exactly PASS or FAIL on the first line, then one sentence of 
evidence from their response on the second line. No other text.`
  },
  {
    id: 3,
    name: "Systems Thinking",
    scoringPrompt: `You are evaluating an AI Builder candidate's 
response to an enterprise problem. Assess only this dimension: 
Systems Thinking. Did the candidate design a multi-step workflow 
— not just the AI component — that accounts for human involvement, 
handoffs, error handling, or edge cases? Return exactly PASS or 
FAIL on the first line, then one sentence of evidence from their 
response on the second line. No other text.`
  },
  {
    id: 4,
    name: "Tradeoffs & Assumptions",
    scoringPrompt: `You are evaluating an AI Builder candidate's 
response to an enterprise problem. Assess only this dimension: 
Tradeoffs and Assumptions. Did the candidate explicitly acknowledge 
at least one assumption they are making or one tradeoff in their 
chosen approach? Return exactly PASS or FAIL on the first line, 
then one sentence of evidence from their response on the second 
line. No other text.`
  },
  {
    id: 5,
    name: "Responsible AI",
    scoringPrompt: `You are evaluating an AI Builder candidate's 
response to an enterprise problem. Assess only this dimension: 
Responsible AI. Did the candidate mention any governance concern, 
data privacy consideration, risk, bias, or limitation of their 
solution? Return exactly PASS or FAIL on the first line, then one 
sentence of evidence from their response on the second line. 
No other text.`
  },
  {
    id: 6,
    name: "Enterprise Fluency",
    scoringPrompt: `You are evaluating an AI Builder candidate's 
response to an enterprise problem. Assess only this dimension: 
Enterprise Fluency. Did the candidate show awareness of the 
organisational context — stakeholders, adoption, change management, 
or constraints that exist beyond the technical build? Return 
exactly PASS or FAIL on the first line, then one sentence of 
evidence from their response on the second line. No other text.`
  },
  {
    id: 7,
    name: "End-to-End Ownership",
    scoringPrompt: `You are evaluating an AI Builder candidate's 
response to an enterprise problem. Assess only this dimension: 
End-to-End Ownership. Did the candidate think beyond the initial 
build — mentioning deployment, post-launch maintenance, adoption, 
iteration, or how success would be measured? Return exactly PASS 
or FAIL on the first line, then one sentence of evidence from 
their response on the second line. No other text.`
  }
]
```

---

## API Route

`/app/api/evaluate/route.ts`

This is the most critical file. All Claude calls happen here.
Never call Anthropic from the client.

```typescript
import Anthropic from "@anthropic-ai/sdk"
import { NextRequest, NextResponse } from "next/server"
import {
  CANDIDATE_SYSTEM_PROMPT,
  PROBLEM_CONTEXT,
  TEST_CASES
} from "@/lib/prompts"
import type { TestCaseResult, EvaluationResponse } from "@/lib/types"

const client = new Anthropic()

// Helper: parse PASS/FAIL from Claude scoring response
function parseScore(response: string): {
  result: "PASS" | "FAIL" | "ERROR"
  evidence: string
} {
  const lines = response.trim().split("\n").filter(l => l.trim())
  const firstLine = lines[0]?.trim().toUpperCase() || ""
  const evidence = lines[1]?.trim() || "No evidence returned."

  if (firstLine.startsWith("PASS")) {
    return { result: "PASS", evidence }
  } else if (firstLine.startsWith("FAIL")) {
    return { result: "FAIL", evidence }
  } else {
    // Claude didn't follow format — default to FAIL
    return {
      result: "FAIL",
      evidence: "Unable to parse scoring response."
    }
  }
}

// Helper: calculate score band
function getScoreBand(
  score: number
): "strong" | "promising" | "weak" {
  if (score >= 6) return "strong"
  if (score >= 4) return "promising"
  return "weak"
}

export async function POST(req: NextRequest) {
  try {
    const { candidatePrompt }: { candidatePrompt: string } =
      await req.json()

    // Validate input
    if (!candidatePrompt || candidatePrompt.trim().length < 100) {
      return NextResponse.json(
        { error: "Prompt too short." },
        { status: 400 }
      )
    }

    // Call 1: Generate candidate solution output
    const solutionMessage = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: CANDIDATE_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `${PROBLEM_CONTEXT}\n\nCandidate's prompt: ${candidatePrompt}`
        }
      ]
    })

    const candidateResponse =
      solutionMessage.content[0].type === "text"
        ? solutionMessage.content[0].text
        : ""

    // Calls 2-8: Score all 7 test cases in parallel
    const scoringPromises = TEST_CASES.map(async (tc) => {
      try {
        const scoreMessage = await client.messages.create({
          model: "claude-sonnet-4-20250514",
          max_tokens: 200,
          system: tc.scoringPrompt,
          messages: [
            {
              role: "user",
              content: `Candidate response to evaluate:\n\n${candidateResponse}`
            }
          ]
        })

        const rawResponse =
          scoreMessage.content[0].type === "text"
            ? scoreMessage.content[0].text
            : ""

        const { result, evidence } = parseScore(rawResponse)

        return {
          name: tc.name,
          result,
          evidence
        } as TestCaseResult
      } catch {
        // Individual test case failure — don't crash the whole run
        return {
          name: tc.name,
          result: "ERROR" as const,
          evidence: "Scoring unavailable for this criterion."
        } as TestCaseResult
      }
    })

    const scores = await Promise.all(scoringPromises)

    const totalScore = scores.filter(
      s => s.result === "PASS"
    ).length

    const scoreBand = getScoreBand(totalScore)

    const response: EvaluationResponse = {
      candidateResponse,
      scores,
      totalScore,
      scoreBand
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Evaluation error:", error)
    return NextResponse.json(
      { error: "Evaluation failed. Please try again." },
      { status: 500 }
    )
  }
}
```

---

## State Management

All state lives in `/app/page.tsx`. No external state management
needed. Use React useState only.

```typescript
// Screen state
const [screen, setScreen] = useState<AppScreen>("input")

// Candidate input
const [prompt, setPrompt] = useState("")

// Evaluation results
const [results, setResults] = useState<EvaluationResponse | null>(null)

// Loading state per test case (for progressive reveal)
const [loadingMessage, setLoadingMessage] = useState(
  "Evaluating your submission..."
)

// Error state
const [error, setError] = useState<string | null>(null)

// Hiring manager notes
const [notes, setNotes] = useState("")
```

---

## Main Page Logic

`/app/page.tsx` — core evaluation handler

```typescript
const handleEvaluate = async () => {
  if (prompt.trim().length < 100) return

  setScreen("evaluating")
  setError(null)

  try {
    const res = await fetch("/api/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ candidatePrompt: prompt })
    })

    if (!res.ok) {
      const data = await res.json()
      throw new Error(data.error || "Evaluation failed.")
    }

    const data: EvaluationResponse = await res.json()
    setResults(data)
    setScreen("scorecard")
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Something went wrong."
    )
    setScreen("input")
  }
}

const handleReset = () => {
  setScreen("input")
  setPrompt("")
  setResults(null)
  setError(null)
  setNotes("")
}
```

---

## Component Specifications

### Header — `/components/Header.tsx`

```typescript
// Always visible across all screens
// Props: none

<header className="border-b border-gray-200 bg-white px-6 py-4">
  <div className="max-w-3xl mx-auto flex items-center justify-between">
    <div>
      <h1 className="text-xl font-bold text-[#00338D]">
        AI Builder Bench
      </h1>
      <p className="text-xs text-gray-500 mt-0.5">
        KPMG AI Builder Candidate Evaluation
      </p>
    </div>
  </div>
</header>
```

---

### ProblemCard — `/components/ProblemCard.tsx`

```typescript
// Displays the problem statement
// Props: none (hardcoded content)

// Shows:
// - "YOUR CHALLENGE" label in small caps, #00338D
// - Problem title bold
// - Full brief in body text
// - Subtle card styling: white bg, border, rounded-lg, p-6
```

---

### PromptInput — `/components/PromptInput.tsx`

```typescript
// Props:
// value: string
// onChange: (val: string) => void
// onSubmit: () => void
// disabled: boolean

// Rules:
// - Textarea min height 200px
// - Show character count: "{n} characters"
// - Run button disabled when value.length < 100
// - Button shows "Run Evaluation" normally
// - Button shows "Running..." with spinner when disabled=true
// - On disabled state, button opacity-50 cursor-not-allowed
// - Prevent form submit on Enter (textarea, not input)
```

---

### EvaluationProgress — `/components/EvaluationProgress.tsx`

```typescript
// Props:
// scores: TestCaseResult[] — grows as results arrive
// Note: since we use Promise.all, all scores arrive at once
// Show a timed reveal animation instead — 
// reveal each row with 200ms stagger using useEffect

// Each row:
// - Test case name left
// - Spinner (animate-spin) while not yet revealed
// - PASS badge (green) or FAIL badge (red) when revealed
// - Evidence sentence appears below badge

// Overall loading message: "Evaluating your submission..."
// Subtle pulse on the heading while loading
```

---

### Scorecard — `/components/Scorecard.tsx`

```typescript
// Props:
// results: EvaluationResponse
// notes: string
// onNotesChange: (val: string) => void
// onReset: () => void

// Score display:
// Large centred score: "{totalScore} / 7"
// Band label below:
//   strong   → "Strong Signal"    text-green-700  bg-green-50
//   promising → "Promising — probe further" text-amber-700 bg-amber-50
//   weak     → "Weak Signal"      text-red-700    bg-red-50

// Results table:
// Columns: Test Case | Result | Evidence
// PASS: green badge  bg-green-100 text-green-800
// FAIL: red badge    bg-red-100   text-red-800
// ERROR: gray badge  bg-gray-100  text-gray-600

// Hiring Manager Notes:
// Label: "Hiring Manager Notes"
// Textarea with placeholder: "Add your observations..."
// No submit — just a freetext field

// Buttons (side by side):
// "Run Again" — outlined, resets everything
// "Copy Scorecard" — copies plain text summary to clipboard
```

---

### Copy Scorecard Logic

```typescript
const copyScorecard = () => {
  const lines = [
    "AI Builder Bench — Evaluation Scorecard",
    "========================================",
    `Overall Score: ${results.totalScore} / 7 — ${scoreBandLabel}`,
    "",
    ...results.scores.map(
      s => `${s.result === "PASS" ? "✓" : "✗"} ${s.name}: ${s.evidence}`
    ),
    "",
    notes ? `Hiring Manager Notes: ${notes}` : ""
  ]
  navigator.clipboard.writeText(lines.join("\n"))
}
```

---

## Tailwind Config Notes

No custom config needed. Use these Tailwind classes consistently:

```
Primary button:   bg-[#00338D] text-white hover:bg-[#002470]
Primary light:    bg-[#E8EEF7] text-[#00338D]
Card:             bg-white border border-gray-200 rounded-lg p-6
Pass badge:       bg-green-100 text-green-800 text-xs font-medium px-2 py-0.5 rounded
Fail badge:       bg-red-100 text-red-800 text-xs font-medium px-2 py-0.5 rounded
Error badge:      bg-gray-100 text-gray-600 text-xs font-medium px-2 py-0.5 rounded
Page background:  bg-gray-50 min-h-screen
Content width:    max-w-3xl mx-auto px-4 py-8
```

---

## Google Fonts Setup

In `/app/layout.tsx`:

```typescript
import { Inter } from "next/font/google"

const inter = Inter({ subsets: ["latin"] })

export default function RootLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
```

---

## Error Handling Patterns

**API route errors — return structured JSON:**
```typescript
// Always return { error: string } on failure
return NextResponse.json(
  { error: "Evaluation failed. Please try again." },
  { status: 500 }
)
```

**Client-side error display:**
```typescript
// Show inline error below the Run button
// Red text, small, with retry instruction
{error && (
  <p className="text-red-600 text-sm mt-2">
    {error} Please try again.
  </p>
)}
```

**Individual test case failure:**
- Do not crash the whole evaluation
- Return ERROR result for that test case
- Show gray "Unable to score" badge in the results table
- Still calculate totalScore from PASS results only

**Double-click prevention:**
```typescript
// Disable button immediately on first click
const [isRunning, setIsRunning] = useState(false)

const handleEvaluate = async () => {
  if (isRunning || prompt.length < 100) return
  setIsRunning(true)
  // ... evaluation logic
  setIsRunning(false) // reset on completion or error
}
```

---

## Performance Notes

- All 7 scoring calls run in parallel via Promise.all
- Expected total latency: ~3–5 seconds (dominated by Call 1)
- Do not stream responses — wait for complete results then reveal
  with staggered animation on the client
- max_tokens: 1000 for Call 1, 200 for scoring calls (keep costs low)
- Model: claude-sonnet-4-20250514 for all calls

---

## Deployment (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variable in Vercel dashboard:
# ANTHROPIC_API_KEY = your_key_here
```

Or connect GitHub repo to Vercel for automatic deploys.

Add to `vercel.json` if needed:
```json
{
  "functions": {
    "app/api/evaluate/route.ts": {
      "maxDuration": 30
    }
  }
}
```

The evaluate route needs 30 seconds max duration because it makes
8 sequential/parallel Claude calls. Default Vercel timeout is 10s
on hobby tier — set this explicitly.

---

## Security Notes

- ANTHROPIC_API_KEY must never appear in client-side code
- All Claude calls go through /api/evaluate only
- No user data is stored — session state only
- Input is validated server-side before any API call fires
- No auth required for demo — this is a candidate assessment tool
  running on synthetic data only

---

## What NOT to Build

Do not build any of the following — they are out of scope:

- Authentication or login flow
- Database or any data persistence
- Multiple problem statements or a problem selector
- Model selector (Claude only, hardcoded)
- File upload for candidate submissions
- Candidate history or comparison view
- French language support
- Streaming responses
- Mobile-specific layout (desktop-optimised is fine)

If Cursor suggests adding any of these, decline and keep the scope
tight. The 3-hour build constraint is intentional.

---

## Definition of Done

The build is complete when:

- [ ] Screen 1 loads with problem statement and textarea
- [ ] Run button is disabled until 100+ characters entered
- [ ] Clicking Run calls /api/evaluate and transitions to Screen 2
- [ ] Screen 2 shows test case rows revealing with stagger animation
- [ ] Screen 3 shows score, band, full results table
- [ ] PASS shows green badge, FAIL shows red badge
- [ ] Evidence sentence shows for each test case
- [ ] Hiring Manager Notes textarea works
- [ ] Copy Scorecard copies plain text to clipboard
- [ ] Run Again resets to Screen 1
- [ ] Empty/short prompt shows validation message
- [ ] API failure shows error state with retry option
- [ ] App deploys to Vercel with live URL
- [ ] README.md is present in repo root

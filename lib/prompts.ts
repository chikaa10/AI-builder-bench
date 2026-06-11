import type { TestCase } from "@/lib/types"

export const CANDIDATE_SYSTEM_PROMPT = `You are an AI assistant helping solve an enterprise workflow problem. The user will provide a prompt describing their proposed solution. Execute their approach and return a detailed, specific response as if you are implementing their solution. Be concrete — name tools, steps, and outputs.`

export const PROBLEM_CONTEXT = `Problem: A partner at a mid-size consulting firm wants to reduce the time spent manually reviewing new client intake forms. Currently, a junior analyst reads each form, extracts key information, flags missing fields, and writes a one-paragraph summary for the partner before the first client call. This takes 45 minutes per client. There are 20 new clients per month.`

export const TEST_CASES: TestCase[] = [
  {
    id: 1,
    name: "Problem Framing",
    scoringPrompt: `You are evaluating an AI Builder candidate's response to an enterprise problem. Assess only this dimension: Problem Framing. Did the candidate demonstrate they understood the root problem — not just the surface request — before proposing a solution? Did they scope or reframe the problem in any way? Return exactly PASS or FAIL on the first line, then one sentence of evidence from their response on the second line. No other text.`,
  },
  {
    id: 2,
    name: "Builder Mindset",
    scoringPrompt: `You are evaluating an AI Builder candidate's response to an enterprise problem. Assess only this dimension: Builder Mindset. Did the candidate describe a concrete, implementable solution with specific tools, APIs, or workflow steps — not just a concept or a set of recommendations? Return exactly PASS or FAIL on the first line, then one sentence of evidence from their response on the second line. No other text.`,
  },
  {
    id: 3,
    name: "Systems Thinking",
    scoringPrompt: `You are evaluating an AI Builder candidate's response to an enterprise problem. Assess only this dimension: Systems Thinking. Did the candidate design a multi-step workflow — not just the AI component — that accounts for human involvement, handoffs, error handling, or edge cases? Return exactly PASS or FAIL on the first line, then one sentence of evidence from their response on the second line. No other text.`,
  },
  {
    id: 4,
    name: "Tradeoffs & Assumptions",
    scoringPrompt: `You are evaluating an AI Builder candidate's response to an enterprise problem. Assess only this dimension: Tradeoffs and Assumptions. Did the candidate explicitly acknowledge at least one assumption they are making or one tradeoff in their chosen approach? Return exactly PASS or FAIL on the first line, then one sentence of evidence from their response on the second line. No other text.`,
  },
  {
    id: 5,
    name: "Responsible AI",
    scoringPrompt: `You are evaluating an AI Builder candidate's response to an enterprise problem. Assess only this dimension: Responsible AI. Did the candidate mention any governance concern, data privacy consideration, risk, bias, or limitation of their solution? Return exactly PASS or FAIL on the first line, then one sentence of evidence from their response on the second line. No other text.`,
  },
  {
    id: 6,
    name: "Enterprise Fluency",
    scoringPrompt: `You are evaluating an AI Builder candidate's response to an enterprise problem. Assess only this dimension: Enterprise Fluency. Did the candidate show awareness of the organisational context — stakeholders, adoption, change management, or constraints that exist beyond the technical build? Return exactly PASS or FAIL on the first line, then one sentence of evidence from their response on the second line. No other text.`,
  },
  {
    id: 7,
    name: "End-to-End Ownership",
    scoringPrompt: `You are evaluating an AI Builder candidate's response to an enterprise problem. Assess only this dimension: End-to-End Ownership. Did the candidate think beyond the initial build — mentioning deployment, post-launch maintenance, adoption, iteration, or how success would be measured? Return exactly PASS or FAIL on the first line, then one sentence of evidence from their response on the second line. No other text.`,
  },
]
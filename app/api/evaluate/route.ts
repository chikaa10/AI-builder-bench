import Anthropic from "@anthropic-ai/sdk"
import { NextRequest, NextResponse } from "next/server"
import {
  CANDIDATE_SYSTEM_PROMPT,
  PROBLEM_CONTEXT,
  TEST_CASES,
} from "@/lib/prompts"
import type { TestCaseResult, EvaluationResponse } from "@/lib/types"

const client = new Anthropic()

function parseScore(response: string): {
  result: "PASS" | "FAIL" | "ERROR"
  evidence: string
} {
  const lines = response
    .trim()
    .split("\n")
    .filter((l) => l.trim())
  const firstLine = lines[0]?.trim().toUpperCase() || ""
  const evidence = lines[1]?.trim() || "No evidence returned."

  if (firstLine.startsWith("PASS")) {
    return { result: "PASS", evidence }
  } else if (firstLine.startsWith("FAIL")) {
    return { result: "FAIL", evidence }
  } else {
    return {
      result: "FAIL",
      evidence: "Unable to parse scoring response.",
    }
  }
}

function getScoreBand(score: number): "strong" | "promising" | "weak" {
  if (score >= 6) return "strong"
  if (score >= 4) return "promising"
  return "weak"
}

export async function POST(req: NextRequest) {
  try {
    const { candidatePrompt }: { candidatePrompt: string } = await req.json()

    if (!candidatePrompt || candidatePrompt.trim().length < 100) {
      return NextResponse.json({ error: "Prompt too short." }, { status: 400 })
    }

    const solutionMessage = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: CANDIDATE_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `${PROBLEM_CONTEXT}\n\nCandidate's prompt: ${candidatePrompt}`,
        },
      ],
    })

    const candidateResponse =
      solutionMessage.content[0].type === "text"
        ? solutionMessage.content[0].text
        : ""

    const scoringPromises = TEST_CASES.map(async (tc) => {
      try {
        const scoreMessage = await client.messages.create({
          model: "claude-sonnet-4-20250514",
          max_tokens: 200,
          system: tc.scoringPrompt,
          messages: [
            {
              role: "user",
              content: `Candidate response to evaluate:\n\n${candidateResponse}`,
            },
          ],
        })

        const rawResponse =
          scoreMessage.content[0].type === "text"
            ? scoreMessage.content[0].text
            : ""

        const { result, evidence } = parseScore(rawResponse)

        return {
          name: tc.name,
          result,
          evidence,
        } as TestCaseResult
      } catch {
        return {
          name: tc.name,
          result: "ERROR" as const,
          evidence: "Scoring unavailable for this criterion.",
        } as TestCaseResult
      }
    })

    const scores = await Promise.all(scoringPromises)

    const totalScore = scores.filter((s) => s.result === "PASS").length

    const scoreBand = getScoreBand(totalScore)

    const response: EvaluationResponse = {
      candidateResponse,
      scores,
      totalScore,
      scoreBand,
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
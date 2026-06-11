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
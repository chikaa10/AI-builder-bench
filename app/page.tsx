"use client"

import { useState } from "react"
import type { AppScreen, EvaluationResponse } from "@/lib/types"
import Header from "@/components/Header"
import ProblemCard from "@/components/ProblemCard"
import PromptInput from "@/components/PromptInput"
import EvaluationProgress from "@/components/EvaluationProgress"
import Scorecard from "@/components/Scorecard"

export default function Home() {
  const [screen, setScreen] = useState<AppScreen>("input")
  const [prompt, setPrompt] = useState("")
  const [results, setResults] = useState<EvaluationResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [notes, setNotes] = useState("")

  const handleEvaluate = async () => {
    if (isRunning || prompt.trim().length < 100) return
    setIsRunning(true)
    setScreen("evaluating")
    setError(null)
    setResults(null)

    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidatePrompt: prompt }),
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
    } finally {
      setIsRunning(false)
    }
  }

  const handleReset = () => {
    setScreen("input")
    setPrompt("")
    setResults(null)
    setError(null)
    setNotes("")
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-8">
        {screen === "input" && (
          <>
            <ProblemCard />
            <PromptInput
              value={prompt}
              onChange={setPrompt}
              onSubmit={handleEvaluate}
              disabled={isRunning}
              error={error}
            />
          </>
        )}

        {screen === "evaluating" && (
          <EvaluationProgress scores={results?.scores ?? null} />
        )}

        {screen === "scorecard" && results && (
          <Scorecard
            results={results}
            notes={notes}
            onNotesChange={setNotes}
            onReset={handleReset}
          />
        )}
      </main>
    </div>
  )
}
"use client"

import { useEffect, useState } from "react"
import type { TestCaseResult } from "@/lib/types"
import { TEST_CASES } from "@/lib/prompts"
import TestCaseRow from "@/components/TestCaseRow"

interface EvaluationProgressProps {
  scores: TestCaseResult[] | null
}

export default function EvaluationProgress({
  scores,
}: EvaluationProgressProps) {
  const [revealedCount, setRevealedCount] = useState(0)

  useEffect(() => {
    if (!scores) {
      setRevealedCount(0)
      return
    }

    setRevealedCount(0)
    const timers: NodeJS.Timeout[] = []

    scores.forEach((_, index) => {
      const timer = setTimeout(() => {
        setRevealedCount((prev) => prev + 1)
      }, (index + 1) * 200)
      timers.push(timer)
    })

    return () => timers.forEach(clearTimeout)
  }, [scores])

  return (
    <div className="mt-8">
      <h2 className="text-lg font-bold text-gray-900 animate-pulse mb-6">
        Evaluating your submission...
      </h2>
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
        {TEST_CASES.map((tc, index) => (
          <TestCaseRow
            key={tc.id}
            name={tc.name}
            testCase={scores?.[index] ?? null}
            revealed={index < revealedCount}
          />
        ))}
      </div>
    </div>
  )
}
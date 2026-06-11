"use client"

import { useState } from "react"
import type { EvaluationResponse } from "@/lib/types"

interface ScorecardProps {
  results: EvaluationResponse
  notes: string
  onNotesChange: (val: string) => void
  onReset: () => void
}

const BAND_CONFIG = {
  strong: {
    label: "Strong Signal",
    textClass: "text-green-700",
    bgClass: "bg-green-50",
  },
  promising: {
    label: "Promising — probe further",
    textClass: "text-amber-700",
    bgClass: "bg-amber-50",
  },
  weak: {
    label: "Weak Signal",
    textClass: "text-red-700",
    bgClass: "bg-red-50",
  },
} as const

export default function Scorecard({
  results,
  notes,
  onNotesChange,
  onReset,
}: ScorecardProps) {
  const [copied, setCopied] = useState(false)
  const band = BAND_CONFIG[results.scoreBand]

  const copyScorecard = () => {
    const lines = [
      "AI Builder Bench — Evaluation Scorecard",
      "========================================",
      `Overall Score: ${results.totalScore} / 7 — ${band.label}`,
      "",
      ...results.scores.map(
        (s) =>
          `${s.result === "PASS" ? "✓" : "✗"} ${s.name}: ${s.evidence}`
      ),
      "",
      notes ? `Hiring Manager Notes: ${notes}` : "",
    ]
    navigator.clipboard.writeText(lines.join("\n"))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="mt-8">
      <div className="text-center mb-8">
        <p className="text-5xl font-bold text-gray-900">
          {results.totalScore} / 7
        </p>
        <span
          className={`inline-block mt-3 text-sm font-medium px-3 py-1 rounded ${band.bgClass} ${band.textClass}`}
        >
          {band.label}
        </span>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left text-xs uppercase tracking-wide font-semibold text-gray-500 px-6 py-3">
                Test Case
              </th>
              <th className="text-left text-xs uppercase tracking-wide font-semibold text-gray-500 px-6 py-3">
                Result
              </th>
              <th className="text-left text-xs uppercase tracking-wide font-semibold text-gray-500 px-6 py-3">
                Evidence
              </th>
            </tr>
          </thead>
          <tbody>
            {results.scores.map((score) => (
              <tr
                key={score.name}
                className="border-b border-gray-100 last:border-b-0"
              >
                <td className="px-6 py-3 text-sm font-medium text-gray-900 whitespace-nowrap">
                  {score.name}
                </td>
                <td className="px-6 py-3">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded ${
                      score.result === "PASS"
                        ? "bg-green-100 text-green-800"
                        : score.result === "FAIL"
                          ? "bg-red-100 text-red-800"
                          : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {score.result === "ERROR"
                      ? "Unable to score"
                      : score.result}
                  </span>
                </td>
                <td className="px-6 py-3 text-xs text-gray-600 leading-relaxed">
                  {score.evidence}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <hr className="my-8 border-gray-200" />

      <div>
        <label className="block text-sm font-medium text-gray-900 mb-2">
          Hiring Manager Notes
        </label>
        <textarea
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Add your observations..."
          className="w-full min-h-[120px] border border-gray-200 rounded p-4 text-sm text-gray-900 leading-relaxed placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00338D] focus:border-transparent resize-y"
        />
      </div>

      <div className="flex gap-3 mt-6">
        <button
          onClick={onReset}
          className="flex-1 border border-[#00338D] text-[#00338D] font-medium py-3 px-4 rounded text-sm hover:bg-[#E8EEF7] transition-colors"
        >
          Run Again
        </button>
        <button
          onClick={copyScorecard}
          className="flex-1 bg-[#00338D] text-white font-medium py-3 px-4 rounded text-sm hover:bg-[#002470] transition-colors"
        >
          {copied ? "Copied!" : "Copy Scorecard"}
        </button>
      </div>
    </div>
  )
}
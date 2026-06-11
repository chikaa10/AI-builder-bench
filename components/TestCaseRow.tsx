import type { TestCaseResult } from "@/lib/types"

interface TestCaseRowProps {
  testCase: TestCaseResult | null
  name: string
  revealed: boolean
}

export default function TestCaseRow({
  testCase,
  name,
  revealed,
}: TestCaseRowProps) {
  return (
    <div className="border-b border-gray-100 py-3 last:border-b-0">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-900">{name}</span>
        {!revealed ? (
          <svg
            className="animate-spin h-4 w-4 text-gray-400"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        ) : testCase ? (
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded ${
              testCase.result === "PASS"
                ? "bg-green-100 text-green-800"
                : testCase.result === "FAIL"
                  ? "bg-red-100 text-red-800"
                  : "bg-gray-100 text-gray-600"
            }`}
          >
            {testCase.result === "ERROR" ? "Unable to score" : testCase.result}
          </span>
        ) : null}
      </div>
      {revealed && testCase && (
        <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
          {testCase.evidence}
        </p>
      )}
    </div>
  )
}
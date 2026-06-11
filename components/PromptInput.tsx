interface PromptInputProps {
  value: string
  onChange: (val: string) => void
  onSubmit: () => void
  disabled: boolean
  error: string | null
}

export default function PromptInput({
  value,
  onChange,
  onSubmit,
  disabled,
  error,
}: PromptInputProps) {
  const charCount = value.length
  const isTooShort = charCount < 100

  return (
    <div className="mt-6">
      <label className="block text-sm font-medium text-gray-900 mb-2">
        Your Solution Prompt
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Describe how you would solve this problem. Write the prompt you would use, explain your approach, and walk through your solution as if you were briefing a senior colleague..."
        className="w-full min-h-[200px] border border-gray-200 rounded p-4 text-sm text-gray-900 leading-relaxed placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00338D] focus:border-transparent resize-y"
        disabled={disabled}
      />
      <div className="flex items-center justify-between mt-1.5 mb-4">
        <p className="text-xs text-gray-500">
          {charCount} character{charCount !== 1 ? "s" : ""}
        </p>
        {isTooShort && charCount > 0 && (
          <p className="text-xs text-gray-500">
            Please describe your solution in more detail
          </p>
        )}
      </div>

      <button
        onClick={onSubmit}
        disabled={disabled || isTooShort}
        className="w-full bg-[#00338D] text-white font-medium py-3 px-4 rounded text-sm hover:bg-[#002470] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {disabled ? (
          <>
            <svg
              className="animate-spin h-4 w-4 text-white"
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
            Running...
          </>
        ) : (
          "Run Evaluation"
        )}
      </button>

      {error && (
        <p className="text-red-600 text-sm mt-2">{error} Please try again.</p>
      )}

      <p className="text-xs text-gray-400 text-center mt-3">
        Your response will be evaluated against 7 criteria from the KPMG AI
        Builder job description.
      </p>
    </div>
  )
}
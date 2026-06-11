export default function ProblemCard() {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
      <p className="text-xs uppercase tracking-wide font-semibold text-[#00338D] mb-2">
        Your Challenge
      </p>
      <h2 className="text-lg font-bold text-gray-900 mb-3">
        Automate Client Intake at a Professional Services Firm
      </h2>
      <p className="text-sm text-gray-700 leading-relaxed">
        A partner at a mid-size consulting firm wants to reduce the time spent
        manually reviewing new client intake forms. Currently, a junior analyst
        reads each form, extracts key information, flags missing fields, and
        writes a one-paragraph summary for the partner before the first client
        call. This takes 45 minutes per client. There are 20 new clients per
        month. You have been asked to solve this. You have access to Claude API.
        Build a solution.
      </p>
    </div>
  )
}
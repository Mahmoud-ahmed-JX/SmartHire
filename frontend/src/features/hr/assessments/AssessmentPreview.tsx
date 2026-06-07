import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock, FileText, Edit2, CheckCircle2 } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import type { Assessment } from "../../../types";

export default function AssessmentPreview() {
  const { id = "" } = useParams<{ id: string }>();
  const { data: assessment, loading, error } = useApiData<Assessment>(ENDPOINTS.HR.ASSESSMENT(id));

  if (loading) return <div className="p-8 text-center text-sm text-zinc-500">Loading assessment…</div>;
  if (error) return <div className="p-8 text-center text-sm text-red-600">{error}</div>;
  if (!assessment) return <div className="p-8 text-center text-sm text-zinc-500">Assessment not found.</div>;

  const totalQuestions = assessment.sections?.reduce((sum, s) => sum + (s.questions?.length ?? 0), 0) ?? 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <Link to="/hr/assessments" className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4 text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to Assessments
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-xl sm:text-2xl text-zinc-900">{assessment.name}</h1>
              <span className={`px-2 py-1 text-xs rounded ${assessment.status === "Published" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                {assessment.status}
              </span>
            </div>
            {assessment.description && <p className="text-sm text-zinc-600 mt-1">{assessment.description}</p>}
          </div>
          <Link to={`/hr/assessments/${id}/edit`} className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors text-sm">
            <Edit2 className="w-4 h-4" />
            Edit
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-5 rounded-xl border border-zinc-200">
          <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl text-zinc-900">{totalQuestions}</div>
          <div className="text-xs text-zinc-500">Questions</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-zinc-200">
          <div className="w-9 h-9 bg-indigo-100 rounded-lg flex items-center justify-center mb-3">
            <FileText className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl text-zinc-900">{assessment.sections?.length ?? 0}</div>
          <div className="text-xs text-zinc-500">Sections</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-zinc-200">
          <div className="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center mb-3">
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl text-zinc-900">{assessment.durationMinutes}</div>
          <div className="text-xs text-zinc-500">Minutes</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-zinc-200">
          <div className="w-9 h-9 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
            <CheckCircle2 className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl text-zinc-900">{assessment.difficulty}</div>
          <div className="text-xs text-zinc-500">Difficulty</div>
        </div>
      </div>

      <div className="space-y-6">
        {(assessment.sections ?? []).map((section, sIdx) => (
          <div key={section.id} className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-zinc-200 bg-zinc-50">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg text-zinc-900">
                    {sIdx + 1}. {section.name}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-zinc-600">
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded">{section.type}</span>
                    <span>Weight: {section.weightPercentage}%</span>
                    <span>•</span>
                    <span>{section.questions?.length ?? 0} questions</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="divide-y divide-zinc-100">
              {(section.questions ?? []).map((q, qIdx) => (
                <div key={q.id} className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                    <p className="text-sm text-zinc-900 min-w-0">
                      <span className="text-zinc-400 mr-2">Q{qIdx + 1}.</span>
                      {q.text}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                      <span className="px-2 py-0.5 text-xs bg-zinc-100 text-zinc-600 rounded">{q.type}</span>
                      <span className="px-2 py-0.5 text-xs bg-zinc-100 text-zinc-600 rounded">{q.scorePoints} pts</span>
                    </div>
                  </div>
                  {q.codeSnippet && (
                    <pre className="bg-zinc-900 text-zinc-100 text-xs p-3 rounded-lg overflow-x-auto mb-3">{q.codeSnippet}</pre>
                  )}
                  {q.options && q.options.length > 0 && (
                    <div className="space-y-2 ml-0 sm:ml-6">
                      {q.options.map((opt) => (
                        <div key={opt.id} className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg border ${opt.isCorrect ? "border-green-300 bg-green-50" : "border-zinc-200"}`}>
                          {opt.isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                          ) : (
                            <div className="w-4 h-4 rounded-full border border-zinc-300 flex-shrink-0" />
                          )}
                          <span className={opt.isCorrect ? "text-green-900" : "text-zinc-700"}>{opt.text}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {(section.questions ?? []).length === 0 && (
                <div className="p-6 text-center text-sm text-zinc-500">No questions in this section.</div>
              )}
            </div>
          </div>
        ))}
        {(assessment.sections ?? []).length === 0 && (
          <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center text-sm text-zinc-500">
            This assessment has no sections yet.
          </div>
        )}
      </div>
    </div>
  );
}

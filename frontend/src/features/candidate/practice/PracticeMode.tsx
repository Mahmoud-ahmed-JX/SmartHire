import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Play, Clock, Target, TrendingUp } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import type { Assessment, PracticeHistory } from "../../../types";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };
function toArray<T>(d: PagedOrArray<T> | undefined): T[] {
  if (!d) return [];
  return Array.isArray(d) ? d : d.items ?? [];
}

const DIFFICULTY_COLOR: Record<string, string> = {
  Easy: "bg-green-50 text-green-700",
  Medium: "bg-amber-50 text-amber-700",
  Hard: "bg-red-50 text-red-700",
  Mixed: "bg-blue-50 text-blue-700",
};

export default function PracticeMode() {
  const navigate = useNavigate();
  const { data: testsRaw, loading } = useApiData<PagedOrArray<Assessment>>(ENDPOINTS.CANDIDATE.PRACTICE_LIST);
  const { data: historyRaw } = useApiData<PagedOrArray<PracticeHistory>>(ENDPOINTS.CANDIDATE.PRACTICE_HISTORY);

  const tests = toArray(testsRaw);
  const history = toArray(historyRaw);

  const stats = useMemo(() => {
    // Only completed/submitted attempts have a scored percentage; in-progress
    // attempts return a null percentage and must not count toward the stats.
    const completed = history.filter(
      (h) => (h.status === "Submitted" || h.status === "AutoSubmitted") && h.percentage != null
    );
    if (completed.length === 0) return { taken: 0, avg: 0, best: 0 };
    const scores = completed.map((h) => h.percentage as number);
    return {
      taken: completed.length,
      avg: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      best: Math.round(Math.max(...scores)),
    };
  }, [history]);

  // Assessments the candidate has already finished at least once. Used only to
  // switch the button label to "Try Again" — it never blocks starting a new attempt.
  const attemptedIds = useMemo(
    () =>
      new Set(
        history
          .filter((h) => h.status === "Submitted" || h.status === "AutoSubmitted")
          .map((h) => h.assessmentId)
      ),
    [history]
  );

  const handleStart = (assessmentId: string) => {
    // Navigate with the assessmentId and the practice flag; TakeAssessment starts
    // the practice attempt exactly once via START_PRACTICE. Passing the assessmentId
    // (not a pre-started attemptId) keeps the two identifiers distinct.
    navigate(`/candidate/assessment/${assessmentId}?mode=practice`);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl text-zinc-900">Practice Mode</h1>
        <p className="text-zinc-600 mt-1">Improve your skills without the pressure of a real application</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
            <Target className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-2xl text-zinc-900">{stats.taken}</div>
          <div className="text-sm text-zinc-600">Practice Tests Taken</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-3">
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <div className="text-2xl text-zinc-900">{stats.avg}%</div>
          <div className="text-sm text-zinc-600">Average Score</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
            <Target className="w-5 h-5 text-purple-600" />
          </div>
          <div className="text-2xl text-zinc-900">{stats.best}%</div>
          <div className="text-sm text-zinc-600">Best Score</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200">
        <div className="p-4 sm:p-6 border-b border-zinc-200">
          <h2 className="text-lg text-zinc-900">Available Practice Tests</h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-zinc-500">Loading practice tests…</div>
        ) : tests.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">
            No practice tests available yet. Check back soon!
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {tests.map((t) => {
              const questionCount = t.sections?.reduce((sum, s) => sum + (s.questions?.length ?? 0), 0) ?? 0;
              const attempted = attemptedIds.has(t.id);
              return (
                <div key={t.id} className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="text-base text-zinc-900">{t.name}</h3>
                      <span className={`px-2 py-0.5 text-xs rounded ${DIFFICULTY_COLOR[t.difficulty] ?? "bg-zinc-50 text-zinc-700"}`}>
                        {t.difficulty}
                      </span>
                    </div>
                    {t.description && <p className="text-sm text-zinc-600 mb-2 line-clamp-1">{t.description}</p>}
                    <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {t.durationMinutes} min
                      </span>
                      <span>{questionCount} question{questionCount === 1 ? "" : "s"}</span>
                      <span>{t.sections?.length ?? 0} section{(t.sections?.length ?? 0) === 1 ? "" : "s"}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleStart(t.id)}
                    className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                  >
                    <Play className="w-4 h-4" />
                    {attempted ? "Try Again" : "Start Practice"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

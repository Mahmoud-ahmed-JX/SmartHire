import { useMemo } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Clock, Target, Star } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import type { Recommendation, Job } from "../../../types";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };
function toArray<T>(d: PagedOrArray<T> | undefined): T[] {
  if (!d) return [];
  return Array.isArray(d) ? d : d.items ?? [];
}

export default function Recommendations() {
  const { data: recsRaw, loading, error } = useApiData<PagedOrArray<Recommendation>>(ENDPOINTS.CANDIDATE.RECOMMENDATIONS);
  const { data: jobsRaw } = useApiData<PagedOrArray<Job>>(ENDPOINTS.JOBS.RECOMMENDED);

  const recommendations = toArray(recsRaw);
  const jobRecommendations = toArray(jobsRaw).slice(0, 3);

  const sortedRecs = useMemo(() => {
    return [...recommendations].sort((a, b) => a.priority - b.priority);
  }, [recommendations]);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl text-zinc-900">Recommendations</h1>
        <p className="text-zinc-600 mt-1">Personalized suggestions to improve your readiness and find matching jobs</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg text-zinc-900 mb-1">Skill Recommendations</h2>

          {loading ? (
            <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center text-sm text-zinc-500">Loading…</div>
          ) : error ? (
            <div className="bg-white rounded-xl border border-red-200 p-10 text-center text-sm text-red-600">{error}</div>
          ) : sortedRecs.length === 0 ? (
            <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center text-sm text-zinc-500">
              No recommendations yet. Take an assessment to generate suggestions.
            </div>
          ) : (
            sortedRecs.map((rec) => {
              const priorityCls =
                rec.gapLevel === "High" ? "bg-red-50 text-red-700" :
                rec.gapLevel === "Medium" ? "bg-amber-50 text-amber-700" :
                "bg-green-50 text-green-700";
              return (
                <div key={rec.id} className="bg-white p-4 sm:p-5 rounded-xl border border-zinc-200 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-base text-zinc-900">{rec.skillName}</h3>
                        <span className={`px-2 py-0.5 text-xs rounded ${priorityCls}`}>{rec.gapLevel} priority</span>
                      </div>
                      <p className="text-sm text-zinc-600">{rec.recommendationText}</p>
                    </div>
                    <div className="text-left sm:text-right text-xs text-zinc-500">
                      <div>Current: {Math.round(rec.currentScore)}%</div>
                      <div>Target: {Math.round(rec.targetScore)}%</div>
                    </div>
                  </div>

                  {rec.suggestedAssessmentId && (
                    <div className="pt-3 border-t border-zinc-100">
                      <Link
                        to={`/candidate/assessment/${rec.suggestedAssessmentId}?mode=practice`}
                        className="inline-flex flex-wrap items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
                      >
                        <BookOpen className="w-4 h-4" />
                        Try: {rec.suggestedAssessmentName ?? "Suggested practice"}
                        {rec.suggestedDurationMinutes && (
                          <span className="flex items-center gap-1 text-xs text-zinc-500">
                            <Clock className="w-3 h-3" />
                            {rec.suggestedDurationMinutes} min
                          </span>
                        )}
                      </Link>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 min-w-0">
            <div className="flex items-center gap-2 mb-4">
              <Star className="w-4 h-4 text-amber-500" />
              <h2 className="text-lg text-zinc-900">Recommended Jobs</h2>
            </div>
            {jobRecommendations.length === 0 ? (
              <p className="text-sm text-zinc-500">No job recommendations yet.</p>
            ) : (
              <div className="space-y-3">
                {jobRecommendations.map((job) => (
                  <Link key={job.id} to={`/candidate/jobs/${job.id}`} className="block p-3 border border-zinc-200 rounded-lg hover:bg-zinc-50 min-w-0">
                    <div className="text-sm text-zinc-900">{job.title}</div>
                    <div className="text-xs text-zinc-600 mt-1">{job.companyName} • {job.location}</div>
                    <div className="text-xs text-blue-600 mt-1">{job.workMode} • {job.employmentType}</div>
                  </Link>
                ))}
                <Link to="/candidate/jobs" className="block text-center text-sm text-blue-600 hover:text-blue-700 pt-2">View all jobs →</Link>
              </div>
            )}
          </div>

          <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl">
            <Target className="w-5 h-5 text-blue-600 mb-2" />
            <h3 className="text-sm text-blue-900 mb-1">Boost your matches</h3>
            <p className="text-xs text-blue-700 mb-3">Close your top skill gaps to unlock more job recommendations.</p>
            <Link to="/candidate/skill-gaps" className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 inline-block w-full sm:w-auto text-center">
              View Skill Gaps
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

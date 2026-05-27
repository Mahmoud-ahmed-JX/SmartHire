import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Target, TrendingUp, Clock, Star, ArrowRight, CheckCircle2, Calendar } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { useAuth } from "../../../context/AuthContext";
import type { Job, CandidateApplication, ReadinessScore, ProgressSnapshot } from "../../../types";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

interface AvailableAssessment {
  id: string;
  assessmentId?: string;
  title: string;
  campaignTitle?: string;
  status: string;
  availableFrom?: string;
  availableUntil?: string;
  score?: number;
  attemptId?: string;
}

function toArray<T>(d: PagedOrArray<T> | undefined): T[] {
  if (!d) return [];
  return Array.isArray(d) ? d : d.items ?? [];
}

export default function CandidateDashboard() {
  const { user } = useAuth();
  const firstName = user?.fullName?.split(" ")[0] ?? "there";

  const { data: applicationsRaw } = useApiData<PagedOrArray<CandidateApplication>>(ENDPOINTS.CANDIDATE.APPLICATIONS);
  const { data: recommendedRaw } = useApiData<PagedOrArray<Job>>(ENDPOINTS.JOBS.RECOMMENDED);
  const { data: readiness } = useApiData<ReadinessScore>(ENDPOINTS.CANDIDATE.READINESS_SCORE);
  const { data: progressRaw } = useApiData<PagedOrArray<ProgressSnapshot>>(ENDPOINTS.CANDIDATE.PROGRESS_HISTORY);
  const { data: availableRaw } = useApiData<PagedOrArray<AvailableAssessment>>(ENDPOINTS.CANDIDATE.AVAILABLE_ASSESSMENTS);
  const { data: practiceHistoryRaw } = useApiData<PagedOrArray<ProgressSnapshot>>(ENDPOINTS.CANDIDATE.PRACTICE_HISTORY);

  const applications = toArray(applicationsRaw);
  const recommendedJobs = toArray(recommendedRaw).slice(0, 3);
  const progress = toArray(progressRaw);
  const availableAssessments = toArray(availableRaw).slice(0, 4);
  const practiceHistory = toArray(practiceHistoryRaw);

  const progressData = useMemo(() => {
    return progress.slice(-6).map((p, i) => ({
      date: `W${i + 1}`,
      score: Math.round(p.overallScore),
    }));
  }, [progress]);

  const avgAssessmentScore = useMemo(() => {
    const scores = progress.map((p) => p.overallScore);
    if (scores.length === 0) return 0;
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }, [progress]);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl text-zinc-900">Welcome back, {firstName}!</h1>
        <p className="text-sm sm:text-base text-zinc-600 mt-1">Here's your progress and latest opportunities</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">{applications.length}</div>
          <div className="text-sm text-zinc-600">Applications Submitted</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">
            {readiness ? `${Math.round(readiness.overallReadinessPercentage)}%` : "—"}
          </div>
          <div className="text-sm text-zinc-600">Readiness Score</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-indigo-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">{practiceHistory.length}</div>
          <div className="text-sm text-zinc-600">Practice Tests Taken</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Star className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">{avgAssessmentScore > 0 ? `${avgAssessmentScore}%` : "—"}</div>
          <div className="text-sm text-zinc-600">Avg Assessment Score</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="lg:col-span-2 bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <div>
              <h2 className="text-base sm:text-lg text-zinc-900">Your Progress</h2>
              <p className="text-xs sm:text-sm text-zinc-600">Recent assessment scores</p>
            </div>
            <Link to="/candidate/progress" className="text-sm text-blue-600 hover:text-blue-700">
              View details
            </Link>
          </div>
          {progressData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="date" stroke="#71717a" tick={{ fontSize: 12 }} />
                <YAxis stroke="#71717a" domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-sm text-zinc-500">
              No assessment results yet. Take a practice test to see your progress.
            </div>
          )}
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <h2 className="text-base sm:text-lg text-zinc-900 mb-2">Quick Actions</h2>
          <p className="text-xs sm:text-sm text-zinc-600 mb-4 sm:mb-6">Continue your journey</p>
          <div className="space-y-3">
            <Link
              to="/candidate/jobs"
              className="block px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <div className="text-sm">Browse Jobs</div>
              <div className="text-xs opacity-90 mt-1">
                {recommendedJobs.length > 0 ? `${recommendedJobs.length} recommended` : "Find your next role"}
              </div>
            </Link>
            <Link
              to="/candidate/practice"
              className="block px-4 py-3 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <div className="text-sm text-zinc-900">Practice Mode</div>
              <div className="text-xs text-zinc-600 mt-1">Improve your skills</div>
            </Link>
            <Link
              to="/candidate/readiness"
              className="block px-4 py-3 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <div className="text-sm text-zinc-900">Check Readiness</div>
              <div className="text-xs text-zinc-600 mt-1">See your score</div>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-base sm:text-lg text-zinc-900">Recommended Jobs</h2>
            <Link to="/candidate/jobs" className="text-xs sm:text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View all
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {recommendedJobs.length === 0 ? (
            <p className="text-sm text-zinc-500 py-8 text-center">No recommendations yet. Complete your profile to get matched.</p>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              {recommendedJobs.map((job) => (
                <Link
                  key={job.id}
                  to={`/candidate/jobs/${job.id}`}
                  className="block p-4 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-sm text-zinc-900">{job.title}</h3>
                      <p className="text-xs text-zinc-600 mt-1">{job.companyName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-zinc-600">
                    <span>{job.location}</span>
                    <span>•</span>
                    <span>{job.workMode}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-base sm:text-lg text-zinc-900">My Assessments</h2>
            <Link to="/candidate/applications" className="text-xs sm:text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View all
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {availableAssessments.length === 0 ? (
            <p className="text-sm text-zinc-500 py-8 text-center">No assessments scheduled.</p>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              {availableAssessments.map((a) => {
                const isCompleted = a.status === "Completed" || a.status === "completed";
                const isAvailable = a.status === "Available" || a.status === "available";
                return (
                  <div
                    key={a.id}
                    className={`p-4 rounded-lg border ${
                      isCompleted ? "border-green-200 bg-green-50/30" : isAvailable ? "border-blue-200 bg-blue-50/30" : "border-amber-200 bg-amber-50/30"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-sm text-zinc-900">{a.title}</h3>
                          {isCompleted && <CheckCircle2 className="w-4 h-4 text-green-600" />}
                          {isAvailable && <Clock className="w-4 h-4 text-blue-600" />}
                          {!isCompleted && !isAvailable && <Calendar className="w-4 h-4 text-amber-600" />}
                        </div>
                        {a.campaignTitle && <p className="text-xs text-zinc-600">{a.campaignTitle}</p>}
                      </div>
                      {isCompleted && a.score !== undefined && (
                        <div className="text-right">
                          <div className="text-lg text-zinc-900 font-semibold">{Math.round(a.score)}%</div>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-end">
                      {isAvailable && (
                        <Link
                          to={`/candidate/assessment/${a.assessmentId ?? a.id}`}
                          className="text-xs px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                          Start Assessment
                        </Link>
                      )}
                      {isCompleted && a.attemptId && (
                        <Link
                          to={`/candidate/results/${a.attemptId}`}
                          className="text-xs px-3 py-1.5 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50"
                        >
                          View Results
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

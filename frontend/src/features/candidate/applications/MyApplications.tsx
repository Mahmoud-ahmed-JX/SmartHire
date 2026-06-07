import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Clock, CheckCircle2, XCircle, Calendar, FileText, TrendingUp, AlertCircle, ChevronDown, ChevronUp } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import type { CandidateApplication, ApplicationStatus } from "../../../types";

interface TimelineEvent {
  title: string;
  description: string;
  timestamp: string;
  type: "info" | "success" | "warning" | "error";
}

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

const STATUS_CONFIG: Record<ApplicationStatus, {
  label: string;
  icon: typeof FileText;
  bgColor: string;
  textColor: string;
  borderColor: string;
}> = {
  Submitted: { label: "Submitted", icon: FileText, bgColor: "bg-blue-50", textColor: "text-blue-700", borderColor: "border-blue-200" },
  AssessmentPending: { label: "Assessment Pending", icon: Calendar, bgColor: "bg-purple-50", textColor: "text-purple-700", borderColor: "border-purple-200" },
  AssessmentCompleted: { label: "Assessment Completed", icon: TrendingUp, bgColor: "bg-indigo-50", textColor: "text-indigo-700", borderColor: "border-indigo-200" },
  Qualified: { label: "Qualified", icon: CheckCircle2, bgColor: "bg-green-50", textColor: "text-green-700", borderColor: "border-green-200" },
  Shortlisted: { label: "Shortlisted", icon: CheckCircle2, bgColor: "bg-green-50", textColor: "text-green-700", borderColor: "border-green-200" },
  Hired: { label: "Hired", icon: CheckCircle2, bgColor: "bg-green-50", textColor: "text-green-700", borderColor: "border-green-200" },
  Rejected: { label: "Not Selected", icon: XCircle, bgColor: "bg-red-50", textColor: "text-red-700", borderColor: "border-red-200" },
  Withdrawn: { label: "Withdrawn", icon: XCircle, bgColor: "bg-zinc-50", textColor: "text-zinc-700", borderColor: "border-zinc-200" },
};

export default function MyApplications() {
  const { data, loading, error } = useApiData<PagedOrArray<CandidateApplication>>(ENDPOINTS.CANDIDATE.APPLICATIONS);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [timelines, setTimelines] = useState<Record<string, TimelineEvent[]>>({});

  const applications: CandidateApplication[] = useMemo(() => {
    if (!data) return [];
    return Array.isArray(data) ? data : data.items ?? [];
  }, [data]);

  const toggleTimeline = async (appId: string) => {
    const next = !expanded[appId];
    setExpanded((prev) => ({ ...prev, [appId]: next }));
    if (next && !timelines[appId]) {
      try {
        const events = await api.get<TimelineEvent[]>(ENDPOINTS.CANDIDATE.APPLICATION_TIMELINE(appId));
        setTimelines((prev) => ({ ...prev, [appId]: events }));
      } catch {
        setTimelines((prev) => ({ ...prev, [appId]: [] }));
      }
    }
  };

  const stats = useMemo(() => {
    const s = { total: applications.length, underReview: 0, accepted: 0, pendingAssessment: 0 };
    applications.forEach((a) => {
      if (a.status === "Submitted") s.underReview++;
      else if (a.status === "Qualified" || a.status === "Shortlisted" || a.status === "Hired") s.accepted++;
      else if (a.status === "AssessmentPending") s.pendingAssessment++;
    });
    return s;
  }, [applications]);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl text-zinc-900">My Applications</h1>
        <p className="text-sm sm:text-base text-zinc-600 mt-1">Track the status of your job applications</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 sm:mb-8">
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="text-2xl sm:text-3xl text-zinc-900 mb-1">{stats.total}</div>
          <div className="text-xs sm:text-sm text-zinc-600">Total Applications</div>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="text-2xl sm:text-3xl text-amber-600 mb-1">{stats.underReview}</div>
          <div className="text-xs sm:text-sm text-zinc-600">Under Review</div>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="text-2xl sm:text-3xl text-green-600 mb-1">{stats.accepted}</div>
          <div className="text-xs sm:text-sm text-zinc-600">Accepted</div>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="text-2xl sm:text-3xl text-purple-600 mb-1">{stats.pendingAssessment}</div>
          <div className="text-xs sm:text-sm text-zinc-600">Pending Assessment</div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center text-sm text-zinc-500">
          Loading applications…
        </div>
      ) : error ? (
        <div className="bg-white rounded-xl border border-red-200 p-10 text-center text-sm text-red-600">{error}</div>
      ) : applications.length === 0 ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center">
          <FileText className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
          <p className="text-sm text-zinc-500 mb-4">You haven't applied to any jobs yet.</p>
          <Link to="/candidate/jobs" className="inline-block px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
            Browse Jobs
          </Link>
        </div>
      ) : (
        <div className="space-y-4 sm:space-y-6">
          {applications.map((app) => {
            const config = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.Submitted;
            const StatusIcon = config.icon;
            // Resume only a still-running (not expired) in-progress real attempt.
            const canResume =
              app.latestAttemptStatus === "InProgress" &&
              (!app.attemptExpiresAt || new Date(app.attemptExpiresAt).getTime() > Date.now());
            const assessmentHref =
              `/candidate/assessment/${app.assessmentId}?campaignId=${app.campaignId}` +
              (canResume && app.attemptId ? `&attemptId=${app.attemptId}` : "");
            return (
              <div key={app.id} className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
                <div className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start gap-3 mb-2">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Briefcase className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base sm:text-lg text-zinc-900 mb-1">{app.campaignTitle}</h3>
                          <p className="text-sm text-zinc-600">{app.companyName}</p>
                          <p className="text-xs text-zinc-500 mt-1">Applied on {app.submittedAt?.slice(0, 10)}</p>
                        </div>
                      </div>
                    </div>

                    <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border self-start ${config.bgColor} ${config.borderColor}`}>
                      <StatusIcon className={`w-5 h-5 ${config.textColor}`} />
                      <span className={`text-sm font-medium ${config.textColor}`}>{config.label}</span>
                    </div>
                  </div>

                  {app.status === "AssessmentPending" && app.assessmentId && (() => {
                    const wasSubmitted =
                      app.latestAttemptStatus === "Submitted" ||
                      app.latestAttemptStatus === "AutoSubmitted";
                    const windowClosed = app.assessmentWindowEnd
                      ? new Date(app.assessmentWindowEnd).getTime() < Date.now()
                      : false;
                    // Assessment already submitted and awaiting HR manual grading
                    if (wasSubmitted) {
                      return (
                        <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
                          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                          <div>
                            <span className="text-sm text-amber-900 font-medium">Assessment submitted — pending HR review</span>
                            <span className="text-xs text-amber-700 block mt-0.5">
                              You will be notified when your final score is ready.
                            </span>
                          </div>
                        </div>
                      );
                    }
                    return windowClosed ? (
                      <div className="mt-4 p-3 bg-zinc-50 border border-zinc-200 rounded-lg flex items-start gap-2">
                        <AlertCircle className="w-5 h-5 text-zinc-500 flex-shrink-0" />
                        <div>
                          <span className="text-sm text-zinc-700">Assessment period has closed.</span>
                          {app.assessmentWindowEnd && (
                            <span className="text-xs text-zinc-500 block mt-0.5">
                              Window closed on {new Date(app.assessmentWindowEnd).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4 p-3 bg-purple-50 border border-purple-200 rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-start gap-2 min-w-0">
                          <AlertCircle className="w-5 h-5 text-purple-600 flex-shrink-0" />
                          <div>
                            <span className="text-sm text-purple-900">
                              {canResume
                                ? "Assessment in progress — resume before the timer runs out."
                                : "Assessment ready — complete it to continue."}
                            </span>
                            {app.assessmentWindowEnd && (
                              <span className="text-xs text-purple-700 block mt-0.5">
                                Available until {new Date(app.assessmentWindowEnd).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                        <Link
                          to={assessmentHref}
                          className="w-full sm:w-auto px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm whitespace-nowrap text-center"
                        >
                          {canResume ? "Resume Assessment" : "Start Assessment"}
                        </Link>
                      </div>
                    );
                  })()}

                  {app.status === "AssessmentCompleted" && app.attemptId && (
                    <div className="mt-4 p-3 bg-indigo-50 border border-indigo-200 rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex items-start gap-2 min-w-0">
                        <TrendingUp className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                        <span className="text-sm text-indigo-900">Assessment submitted — view your results</span>
                      </div>
                      <Link
                        to={`/candidate/results/${app.attemptId}`}
                        className="w-full sm:w-auto px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm whitespace-nowrap text-center"
                      >
                        View Results
                      </Link>
                    </div>
                  )}

                  <button
                    onClick={() => toggleTimeline(app.id)}
                    className="mt-4 flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
                  >
                    {expanded[app.id] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    {expanded[app.id] ? "Hide timeline" : "View timeline"}
                  </button>
                </div>

                {expanded[app.id] && (
                  <div className="p-4 sm:p-6 bg-zinc-50 border-t border-zinc-200">
                    <h4 className="text-sm font-medium text-zinc-900 mb-4">Application Timeline</h4>
                    {timelines[app.id] === undefined ? (
                      <div className="text-sm text-zinc-500">Loading timeline…</div>
                    ) : timelines[app.id].length === 0 ? (
                      <div className="text-sm text-zinc-500">No events recorded yet.</div>
                    ) : (
                      <div className="space-y-4">
                        {timelines[app.id].map((event, idx) => (
                          <div key={idx} className="flex gap-4">
                            <div className="flex flex-col items-center">
                              <div className={`w-2 h-2 rounded-full ${
                                event.type === "success" ? "bg-green-600" :
                                event.type === "error" ? "bg-red-600" :
                                event.type === "warning" ? "bg-amber-600" :
                                "bg-blue-600"
                              }`} />
                              {idx < timelines[app.id].length - 1 && (
                                <div className="w-0.5 h-full bg-zinc-200 mt-1 min-h-[40px]" />
                              )}
                            </div>
                            <div className="flex-1 pb-4">
                              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                                <div className="min-w-0">
                                  <h5 className="text-sm text-zinc-900 font-medium">{event.title}</h5>
                                  <p className="text-xs text-zinc-600 mt-1">{event.description}</p>
                                </div>
                                <span className="text-xs text-zinc-500 sm:whitespace-nowrap">
                                  {new Date(event.timestamp).toLocaleString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

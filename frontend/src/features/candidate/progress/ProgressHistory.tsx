import { useMemo } from "react";
import { Calendar, TrendingUp, Target, Award } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import type { ProgressSnapshot } from "../../../types";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };
function toArray<T>(d: PagedOrArray<T> | undefined): T[] {
  if (!d) return [];
  return Array.isArray(d) ? d : d.items ?? [];
}

// Human-friendly labels for the backend SectionType enum values. Keeps the raw
// enum out of the UI without hardcoding or hiding any section type.
const SECTION_TYPE_LABEL: Record<string, string> = {
  Technical: "Technical Skill",
  Coding: "Coding Challenge",
  SoftSkills: "Soft Skills",
  Behavioral: "Behavioral",
  General: "General / Other",
};

export default function ProgressHistory() {
  const { data, loading, error } = useApiData<PagedOrArray<ProgressSnapshot>>(ENDPOINTS.CANDIDATE.PROGRESS_HISTORY);
  const { data: practiceRaw } = useApiData<PagedOrArray<ProgressSnapshot>>(ENDPOINTS.CANDIDATE.PRACTICE_HISTORY);

  const snapshots = toArray(data);
  const practice = toArray(practiceRaw);

  const chartData = useMemo(() => {
    return snapshots.slice(-20).map((s) => ({
      date: new Date(s.recordedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      overall: Math.round(s.overallScore),
      technical: Math.round(s.technicalScore),
      soft: Math.round(s.softSkillsScore),
    }));
  }, [snapshots]);

  const stats = useMemo(() => {
    if (snapshots.length === 0) return { latest: 0, best: 0, avg: 0, improvement: 0 };
    const scores = snapshots.map((s) => s.overallScore);
    const latest = Math.round(scores[scores.length - 1]);
    const best = Math.round(Math.max(...scores));
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const first = scores[0];
    const improvement = Math.round(latest - first);
    return { latest, best, avg, improvement };
  }, [snapshots]);

  if (loading) return <div className="p-8 text-center text-sm text-zinc-500">Loading progress…</div>;
  if (error) return <div className="p-8 text-center text-sm text-red-600">{error}</div>;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl text-zinc-900">Progress &amp; History</h1>
        <p className="text-zinc-600 mt-1">Track your improvement journey over time</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-5 rounded-xl border border-zinc-200">
          <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl text-zinc-900">{stats.latest}%</div>
          <div className="text-xs text-zinc-500">Latest Score</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-zinc-200">
          <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center mb-3">
            <Award className="w-4 h-4 text-green-600" />
          </div>
          <div className="text-2xl text-zinc-900">{stats.best}%</div>
          <div className="text-xs text-zinc-500">Best Score</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-zinc-200">
          <div className="w-9 h-9 bg-indigo-100 rounded-lg flex items-center justify-center mb-3">
            <Target className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl text-zinc-900">{stats.avg}%</div>
          <div className="text-xs text-zinc-500">Average Score</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-zinc-200">
          <div className="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center mb-3">
            <Calendar className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl text-zinc-900">
            {stats.improvement >= 0 ? "+" : ""}{stats.improvement}
          </div>
          <div className="text-xs text-zinc-500">Improvement</div>
        </div>
      </div>

      <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 mb-6 min-w-0">
        <h2 className="text-lg text-zinc-900 mb-4">Score Progression</h2>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="overall" name="Overall" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="technical" name="Technical" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="soft" name="Soft Skills" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[320px] flex items-center justify-center text-sm text-zinc-500">
            No progress data yet. Take practice tests to start tracking.
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-zinc-200">
        <div className="p-4 sm:p-6 border-b border-zinc-200">
          <h2 className="text-lg text-zinc-900">Assessment History</h2>
          <p className="text-sm text-zinc-500 mt-1">Every assessment attempt with score</p>
        </div>
        {snapshots.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">No assessment attempts yet.</div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {[...snapshots].reverse().map((s) => {
              const sections = s.sectionBreakdown ?? [];
              const hasSections = sections.length > 0;
              const showContribution = sections.length > 1;

              // Fallback (no per-section data): keep the previous safe display and
              // never show a misleading "Soft 0%".
              const fallbackParts: string[] = [];
              if (!hasSections) {
                if (s.technicalScore > 0) fallbackParts.push(`Tech ${Math.round(s.technicalScore)}%`);
                if (s.softSkillsScore > 0) fallbackParts.push(`Soft ${Math.round(s.softSkillsScore)}%`);
              }

              return (
                <div key={s.attemptId} className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-sm text-zinc-900">
                        {s.assessmentName?.trim() || `Attempt ${s.attemptId.slice(0, 8)}`}
                      </div>
                      <div className="text-xs text-zinc-500 mt-1">{new Date(s.recordedAt).toLocaleString()}</div>
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <div className="text-lg text-zinc-900">{Math.round(s.overallScore)}%</div>
                      <div className="text-xs text-zinc-500">Overall</div>
                    </div>
                  </div>

                  {hasSections ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {sections.map((sec, i) => (
                        <span
                          key={i}
                          className="inline-flex flex-wrap items-center gap-1.5 px-2.5 py-1 bg-zinc-50 border border-zinc-200 rounded-lg text-xs break-words"
                        >
                          <span className="text-zinc-900">{sec.sectionName}</span>
                          <span className="text-zinc-400">·</span>
                          <span className="text-zinc-500">
                            {SECTION_TYPE_LABEL[sec.sectionType] ?? sec.sectionType}
                          </span>
                          <span className="text-zinc-900">{Math.round(sec.percentage)}%</span>
                          {showContribution && (
                            <span className="text-zinc-400">
                              ({Math.round(sec.weightedContribution)}% of total)
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  ) : (
                    fallbackParts.length > 0 && (
                      <div className="mt-2 text-xs text-zinc-500">{fallbackParts.join(" • ")}</div>
                    )
                  )}
                </div>
              );
            })}
          </div>
        )}
        {practice.length > 0 && (
          <div className="p-4 text-xs text-zinc-500 border-t border-zinc-100">
            Plus {practice.length} practice attempt{practice.length === 1 ? "" : "s"}.
          </div>
        )}
      </div>
    </div>
  );
}

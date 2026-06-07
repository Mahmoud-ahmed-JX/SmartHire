import { useMemo } from "react";
import { Link } from "react-router-dom";
import { TrendingUp, Target, Award, ArrowRight, Zap } from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import type { ReadinessScore as ReadinessScoreDto, ProgressSnapshot, SkillGap } from "../../../types";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };
function toArray<T>(d: PagedOrArray<T> | undefined): T[] {
  if (!d) return [];
  return Array.isArray(d) ? d : d.items ?? [];
}

function ReadinessGauge({ score }: { score: number }) {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const gaugeArc = circumference * 0.75;
  const fillLength = (score / 100) * gaugeArc;
  const color = score >= 80 ? "#22c55e" : score >= 60 ? "#3b82f6" : "#f59e0b";

  return (
    <svg viewBox="0 0 200 200" className="w-52 h-52">
      <circle cx="100" cy="100" r={radius} fill="none" stroke="#e4e4e7" strokeWidth="14" strokeLinecap="round"
        strokeDasharray={`${gaugeArc} ${circumference - gaugeArc}`} transform="rotate(135 100 100)" />
      <circle cx="100" cy="100" r={radius} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round"
        strokeDasharray={`${fillLength} ${circumference}`} transform="rotate(135 100 100)" />
      <text x="100" y="96" textAnchor="middle" fill="#18181b" fontSize="28" fontWeight="600">{score}%</text>
      <text x="100" y="118" textAnchor="middle" fill="#71717a" fontSize="12">Readiness</text>
    </svg>
  );
}

export default function ReadinessScore() {
  const { data: readiness, loading } = useApiData<ReadinessScoreDto>(ENDPOINTS.CANDIDATE.READINESS_SCORE);
  const { data: progressRaw } = useApiData<PagedOrArray<ProgressSnapshot>>(ENDPOINTS.CANDIDATE.PROGRESS_HISTORY);
  const { data: gapsRaw } = useApiData<PagedOrArray<SkillGap>>(ENDPOINTS.CANDIDATE.SKILL_GAP_ANALYSIS);

  const progress = toArray(progressRaw);
  const gaps = toArray(gapsRaw);

  const progressOverTime = useMemo(() => {
    return progress.slice(-8).map((p) => ({
      date: new Date(p.recordedAt).toLocaleDateString(undefined, { month: "short" }),
      score: Math.round(p.overallScore),
    }));
  }, [progress]);

  const radarData = useMemo(() => {
    return gaps.slice(0, 6).map((g) => ({
      skill: g.skillName,
      you: Math.round(g.currentScore),
      roleReq: Math.round(g.targetScore),
    }));
  }, [gaps]);

  if (loading) return <div className="p-8 text-center text-sm text-zinc-500">Loading readiness…</div>;

  const overall = Math.round(readiness?.overallReadinessPercentage ?? 0);
  const technical = Math.round(readiness?.technicalReadiness ?? 0);
  const soft = Math.round(readiness?.softSkillsReadiness ?? 0);

  const categoryScores = [
    { category: "Technical", score: technical },
    { category: "Soft Skills", score: soft },
    ...(readiness?.completionScore !== undefined ? [{ category: "Completion", score: Math.round(readiness.completionScore ?? 0) }] : []),
    ...(readiness?.consistencyScore !== undefined ? [{ category: "Consistency", score: Math.round(readiness.consistencyScore ?? 0) }] : []),
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl text-zinc-900">Readiness Score</h1>
        <p className="text-zinc-600 mt-1">
          {readiness?.targetRole ? `Targeting: ${readiness.targetRole}` : "How prepared you are for your target role"}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 flex flex-col items-center justify-center min-w-0">
          <ReadinessGauge score={overall} />
          <p className="text-sm text-zinc-600 mt-2 text-center">
            {overall >= 80 ? "You're ready" : overall >= 60 ? "Almost there" : "Keep practicing"}
          </p>
          {readiness?.lastCalculatedAt && (
            <p className="text-xs text-zinc-500 mt-1">Updated {new Date(readiness.lastCalculatedAt).toLocaleDateString()}</p>
          )}
        </div>

        <div className="lg:col-span-2 bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 min-w-0">
          <h2 className="text-lg text-zinc-900 mb-4">Readiness Breakdown</h2>
          <div className="space-y-4">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-2">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-zinc-700">Technical Readiness</span>
                </div>
                <span className="text-sm text-zinc-900">{technical}%</span>
              </div>
              <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full" style={{ width: `${technical}%` }} />
              </div>
            </div>
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-2">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-indigo-600" />
                  <span className="text-sm text-zinc-700">Soft Skills Readiness</span>
                </div>
                <span className="text-sm text-zinc-900">{soft}%</span>
              </div>
              <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${soft}%` }} />
              </div>
            </div>
            {readiness?.completionScore !== undefined && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-2">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-zinc-700">Completion Score</span>
                  </div>
                  <span className="text-sm text-zinc-900">{Math.round(readiness.completionScore)}%</span>
                </div>
                <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                  <div className="h-full bg-green-600 rounded-full" style={{ width: `${readiness.completionScore}%` }} />
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-6 border-t border-zinc-200 flex flex-col sm:flex-row gap-3">
            <Link to="/candidate/skill-gaps" className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
              <Target className="w-4 h-4" />
              View Skill Gaps
            </Link>
            <Link to="/candidate/recommendations" className="flex items-center justify-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 text-sm">
              <TrendingUp className="w-4 h-4" />
              See Recommendations
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 min-w-0">
          <h2 className="text-lg text-zinc-900 mb-4">Readiness Over Time</h2>
          {progressOverTime.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={progressOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[260px] flex items-center justify-center text-sm text-zinc-500">Take more assessments to track progress</div>
          )}
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 min-w-0">
          <h2 className="text-lg text-zinc-900 mb-4">Readiness by Category</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={categoryScores}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey="category" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="score" name="Readiness" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {radarData.length > 2 && (
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 mb-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <h2 className="text-lg text-zinc-900">Skills vs. Target Role</h2>
            <Link to="/candidate/skill-gaps" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              Details
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <ResponsiveContainer width="100%" height={340}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e4e4e7" />
              <PolarAngleAxis dataKey="skill" tick={{ fontSize: 12, fill: "#71717a" }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: "#a1a1aa" }} />
              <Radar name="You" dataKey="you" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
              <Radar name="Role requirement" dataKey="roleReq" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

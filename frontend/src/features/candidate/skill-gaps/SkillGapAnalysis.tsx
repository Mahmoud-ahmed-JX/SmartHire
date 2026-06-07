import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Target, TrendingUp, AlertCircle, ChevronDown, ChevronUp, Clock, BookOpen } from "lucide-react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip
} from "recharts";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import type { SkillGap } from "../../../types";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

function toArray<T>(d: PagedOrArray<T> | undefined): T[] {
  if (!d) return [];
  return Array.isArray(d) ? d : d.items ?? [];
}

function priorityForGapLevel(level: SkillGap["gapLevel"]): "high" | "medium" | "low" {
  if (level === "High") return "high";
  if (level === "Medium") return "medium";
  return "low";
}

export default function SkillGapAnalysis() {
  const { data, loading, error } = useApiData<PagedOrArray<SkillGap>>(ENDPOINTS.CANDIDATE.SKILL_GAP_ANALYSIS);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const gaps = toArray(data);

  const radarData = useMemo(() => {
    return gaps.slice(0, 7).map((g) => ({
      skill: g.skillName,
      current: Math.round(g.currentScore),
      target: Math.round(g.targetScore),
    }));
  }, [gaps]);

  const barData = useMemo(() => {
    return gaps.slice(0, 8).map((g) => ({
      skill: g.skillName,
      gap: Math.round(g.targetScore - g.currentScore),
    }));
  }, [gaps]);

  const stats = useMemo(() => {
    const totalGap = gaps.reduce((s, g) => s + Math.max(0, g.targetScore - g.currentScore), 0);
    const high = gaps.filter((g) => g.gapLevel === "High").length;
    const medium = gaps.filter((g) => g.gapLevel === "Medium").length;
    const low = gaps.filter((g) => g.gapLevel === "Low").length;
    return { totalGap: Math.round(totalGap), high, medium, low };
  }, [gaps]);

  if (loading) return <div className="p-8 text-center text-sm text-zinc-500">Loading skill gaps…</div>;
  if (error) return <div className="p-8 text-center text-sm text-red-600">{error}</div>;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl text-zinc-900">Skill Gap Analysis</h1>
        <p className="text-zinc-600 mt-1">Areas where your skills don't yet match what your target role requires</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-5 rounded-xl border border-zinc-200">
          <div className="w-9 h-9 bg-red-100 rounded-lg flex items-center justify-center mb-3">
            <AlertCircle className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl text-zinc-900">{stats.high}</div>
          <div className="text-xs text-zinc-500">High-priority gaps</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-zinc-200">
          <div className="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center mb-3">
            <Target className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl text-zinc-900">{stats.medium}</div>
          <div className="text-xs text-zinc-500">Medium-priority gaps</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-zinc-200">
          <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center mb-3">
            <TrendingUp className="w-4 h-4 text-green-600" />
          </div>
          <div className="text-2xl text-zinc-900">{stats.low}</div>
          <div className="text-xs text-zinc-500">Low-priority gaps</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-zinc-200">
          <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
            <BookOpen className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl text-zinc-900">{stats.totalGap}</div>
          <div className="text-xs text-zinc-500">Total gap (points)</div>
        </div>
      </div>

      {gaps.length === 0 ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center text-sm text-zinc-500">
          No skill-gap data yet. Take an assessment to generate your gap profile.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {radarData.length > 2 && (
              <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 min-w-0">
                <h2 className="text-lg text-zinc-900 mb-4">Current vs. Target</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#e4e4e7" />
                    <PolarAngleAxis dataKey="skill" tick={{ fontSize: 12, fill: "#71717a" }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: "#a1a1aa" }} />
                    <Radar name="Current" dataKey="current" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                    <Radar name="Target" dataKey="target" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} />
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 min-w-0">
              <h2 className="text-lg text-zinc-900 mb-4">Gap Size by Skill</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={barData} layout="vertical" margin={{ left: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="skill" type="category" tick={{ fontSize: 11 }} width={100} />
                  <Tooltip />
                  <Bar dataKey="gap" fill="#ef4444" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-zinc-200">
            <div className="p-4 sm:p-6 border-b border-zinc-200">
              <h2 className="text-lg text-zinc-900">Detailed Gap Breakdown</h2>
            </div>
            <div className="divide-y divide-zinc-100">
              {gaps.map((g) => {
                const priority = priorityForGapLevel(g.gapLevel);
                const isOpen = expandedId === g.id;
                const gap = Math.max(0, Math.round(g.targetScore - g.currentScore));
                return (
                  <div key={g.id} className="p-4 sm:p-6">
                    <button onClick={() => setExpandedId(isOpen ? null : g.id)} className="w-full flex items-start gap-4 text-left">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <h3 className="text-sm text-zinc-900">{g.skillName}</h3>
                          <span className={`px-2 py-0.5 text-xs rounded ${
                            priority === "high" ? "bg-red-50 text-red-700" :
                            priority === "medium" ? "bg-amber-50 text-amber-700" :
                            "bg-green-50 text-green-700"
                          }`}>
                            {priority} priority
                          </span>
                          <span className="text-xs text-zinc-500">Gap: {gap} pts</span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                          <div className="flex-1 h-2 bg-zinc-200 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${g.currentScore}%` }} />
                          </div>
                          <span className="text-xs text-zinc-600 sm:w-32 sm:text-right">
                            {Math.round(g.currentScore)}% / {Math.round(g.targetScore)}%
                          </span>
                        </div>
                      </div>
                      {isOpen ? <ChevronUp className="w-4 h-4 text-zinc-400" /> : <ChevronDown className="w-4 h-4 text-zinc-400" />}
                    </button>

                    {isOpen && (
                      <div className="mt-4 pt-4 border-t border-zinc-200">
                        {g.recommendationText && (
                          <p className="text-sm text-zinc-700 mb-3">{g.recommendationText}</p>
                        )}
                        <Link to="/candidate/recommendations" className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700">
                          <Clock className="w-4 h-4" />
                          See learning recommendations
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

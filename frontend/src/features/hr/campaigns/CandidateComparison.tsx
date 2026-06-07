import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Radar, ResponsiveContainer, Legend, Tooltip,
} from "recharts";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";

const COLORS = ["#3b82f6", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b"];

interface ComparedCandidate {
  candidateProfileId: string;
  candidateFullName: string;
  candidateEmail: string;
  jobApplicationId: string;
  applicationStatus: string;
  finalRank: number;
  finalScore: number;
  overallScore: number;
  technicalScore: number;
  softSkillsScore: number;
  skillMatchScore: number;
  behavioralRiskScore: number;
  recommendationStatus: string;
  integrityStatus: string;
  generatedAt: string;
}

const metrics = [
  { key: "overallScore"   as const, label: "Overall"    },
  { key: "technicalScore" as const, label: "Technical"  },
  { key: "softSkillsScore"as const, label: "Soft Skills"},
  { key: "skillMatchScore"as const, label: "Skill Match"},
];

export default function CandidateComparison() {
  const { id: campaignId = "" } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const candidateIds = useMemo(
    () => searchParams.get("candidateIds")?.split(",").filter(Boolean) ?? [],
    [searchParams]
  );

  const [candidates, setCandidates] = useState<ComparedCandidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (candidateIds.length === 0) return;
    setLoading(true);
    setError(null);
    api
      .post<ComparedCandidate[]>(ENDPOINTS.HR.COMPARE(campaignId), { candidateIds })
      .then((data) => setCandidates(Array.isArray(data) ? data : []))
      .catch((err) => setError(err instanceof Error ? err.message : "Compare failed"))
      .finally(() => setLoading(false));
  }, [campaignId, candidateIds.join(",")]);

  const radarData = useMemo(() => {
    if (candidates.length === 0) return [];
    return metrics.map((m) => ({
      skill: m.label,
      ...Object.fromEntries(candidates.map((c) => [c.candidateFullName, c[m.key] ?? 0])),
    }));
  }, [candidates]);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <Link
          to={`/hr/campaigns/${campaignId}/shortlist`}
          className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Shortlist
        </Link>
        <h1 className="text-2xl text-zinc-900">Candidate Comparison</h1>
        <p className="text-zinc-600 mt-1 text-sm">Side-by-side analysis of selected candidates</p>
      </div>

      {candidateIds.length === 0 ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center text-sm text-zinc-500">
          No candidates selected. Go back to the{" "}
          <Link to={`/hr/campaigns/${campaignId}/shortlist`} className="text-blue-600 hover:text-blue-700">
            Ranked Shortlist
          </Link>{" "}
          and click "Compare Top 3".
        </div>
      ) : loading ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-10 flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-zinc-500">Loading comparison...</p>
        </div>
      ) : error ? (
        <div className="bg-white rounded-xl border border-red-200 p-10 text-center">
          <p className="text-sm text-red-600 mb-3">{error}</p>
          <button
            onClick={() => {
              setLoading(true);
              setError(null);
              api
                .post<ComparedCandidate[]>(ENDPOINTS.HR.COMPARE(campaignId), { candidateIds })
                .then((data) => setCandidates(Array.isArray(data) ? data : []))
                .catch((err) => setError(err instanceof Error ? err.message : "Compare failed"))
                .finally(() => setLoading(false));
            }}
            className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      ) : candidates.length === 0 ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center text-sm text-zinc-500">
          No comparison data available. Make sure the candidates have completed assessments.
        </div>
      ) : (
        <>
          {/* Candidate score cards */}
          <div
            className="grid gap-4 mb-6"
            style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))" }}
          >
            {candidates.map((c, i) => (
              <div
                key={c.candidateProfileId}
                className="bg-white rounded-xl border border-zinc-200 p-4 sm:p-5 flex flex-col items-center gap-3 min-w-0"
                style={{ borderTopWidth: 4, borderTopColor: COLORS[i % COLORS.length] }}
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white text-sm font-medium"
                  style={{ background: COLORS[i % COLORS.length] }}
                >
                  {c.candidateFullName?.slice(0, 2).toUpperCase() ?? "?"}
                </div>
                <div className="text-center min-w-0">
                  <div className="text-sm font-medium text-zinc-900 break-words">{c.candidateFullName}</div>
                  <div className="text-xs text-zinc-500 break-words">{c.candidateEmail}</div>
                  <div className="text-xs text-zinc-400 mt-1">Rank #{c.finalRank}</div>
                </div>
                <div className="w-full space-y-2 mt-2">
                  {metrics.map((m) => (
                    <div key={m.key} className="flex items-center gap-2">
                      <span className="text-xs text-zinc-500 w-20 flex-shrink-0">{m.label}</span>
                      <div className="flex-1 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${c[m.key] ?? 0}%`, background: COLORS[i % COLORS.length] }}
                        />
                      </div>
                      <span className="text-xs text-zinc-700 w-9 text-right">
                        {(c[m.key] ?? 0).toFixed(0)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Radar chart */}
          {radarData.length > 0 && (
            <div className="bg-white rounded-xl border border-zinc-200 p-4 sm:p-6 mb-6 min-w-0">
              <h2 className="text-lg text-zinc-900 mb-6">Skills Comparison</h2>
              <ResponsiveContainer width="100%" height={320}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e4e4e7" />
                  <PolarAngleAxis dataKey="skill" tick={{ fill: "#71717a", fontSize: 12 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#71717a", fontSize: 10 }} />
                  {candidates.map((c, i) => (
                    <Radar
                      key={c.candidateProfileId}
                      name={c.candidateFullName}
                      dataKey={c.candidateFullName}
                      stroke={COLORS[i % COLORS.length]}
                      fill={COLORS[i % COLORS.length]}
                      fillOpacity={0.15}
                    />
                  ))}
                  <Legend />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Comparison table */}
          <div className="bg-white rounded-xl border border-zinc-200 overflow-x-auto">
            <table className="w-full min-w-[500px]">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr>
                  <th className="text-left px-6 py-4 text-xs text-zinc-500 uppercase tracking-wide font-medium">
                    Metric
                  </th>
                  {candidates.map((c, i) => (
                    <th key={c.candidateProfileId} className="text-left px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ background: COLORS[i % COLORS.length] }}
                        />
                        <div>
                          <div className="text-sm text-zinc-900">{c.candidateFullName}</div>
                          <div className="text-xs text-zinc-500">Rank #{c.finalRank}</div>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                <tr>
                  <td className="px-6 py-4 text-sm font-medium text-zinc-700">Final Score</td>
                  {candidates.map((c) => {
                    const max = Math.max(...candidates.map((x) => x.finalScore ?? 0));
                    return (
                      <td key={c.candidateProfileId} className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-medium text-zinc-900">
                            {c.finalScore?.toFixed(1) ?? "-"}%
                          </span>
                          {c.finalScore === max && candidates.length > 1 && (
                            <span className="px-2 py-0.5 bg-green-50 text-green-700 text-xs rounded-full">
                              Highest
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
                {metrics.map((m) => (
                  <tr key={m.key}>
                    <td className="px-6 py-4 text-sm text-zinc-700">{m.label}</td>
                    {candidates.map((c) => (
                      <td key={c.candidateProfileId} className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-zinc-900">{(c[m.key] ?? 0).toFixed(1)}%</span>
                          <div className="w-20 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full"
                              style={{ width: `${c[m.key] ?? 0}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td className="px-6 py-4 text-sm text-zinc-700">Integrity</td>
                  {candidates.map((c) => (
                    <td key={c.candidateProfileId} className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          c.integrityStatus === "Clean"
                            ? "bg-green-50 text-green-700"
                            : c.integrityStatus === "Flagged"
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {c.integrityStatus ?? "Unknown"}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-4"></td>
                  {candidates.map((c) => (
                    <td key={c.candidateProfileId} className="px-6 py-4">
                      <Link
                        to={`/hr/campaigns/${campaignId}/applicants/${c.jobApplicationId}?from=compare&candidateIds=${candidateIds.join(",")}`}
                        className="inline-block px-4 py-2 text-sm text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap"
                      >
                        View Profile
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

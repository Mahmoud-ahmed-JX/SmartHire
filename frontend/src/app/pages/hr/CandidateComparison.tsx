import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Plus } from "lucide-react";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend } from "recharts";
import { api } from "../../../services/api";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };
const COLORS = ["#3b82f6", "#8b5cf6", "#06b6d4", "#f59e0b"];

interface ApplicantRow {
  id: string;
  candidateName: string;
  experienceYears?: number;
  overallScore?: number;
}

interface ComparisonRow {
  id: string;
  candidateName: string;
  experienceYears?: number;
  overallScore: number;
  technicalScore?: number;
  softSkillsScore?: number;
  sectionScores?: { sectionName: string; percentage: number }[];
  tabSwitches?: number;
  answerChanges?: number;
  timeSpentMinutes?: number;
}

export default function CandidateComparison() {
  const { id: campaignId = "" } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const initialIds = useMemo(() => searchParams.getAll("c"), [searchParams]);

  const { data: applicantsRaw } = useApiData<PagedOrArray<ApplicantRow>>(ENDPOINTS.HR.APPLICANTS(campaignId));
  const candidates: ApplicantRow[] = useMemo(() => {
    if (!applicantsRaw) return [];
    return Array.isArray(applicantsRaw) ? applicantsRaw : applicantsRaw.items ?? [];
  }, [applicantsRaw]);

  const [selectedIds, setSelectedIds] = useState<string[]>(initialIds);
  const [rows, setRows] = useState<ComparisonRow[]>([]);
  const [loadingCompare, setLoadingCompare] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialIds.length === 0 && candidates.length > 0) {
      const top = [...candidates].sort((a, b) => (b.overallScore ?? 0) - (a.overallScore ?? 0)).slice(0, 3).map((c) => c.id);
      setSelectedIds(top);
    }
  }, [candidates, initialIds]);

  useEffect(() => {
    if (selectedIds.length === 0) {
      setRows([]);
      return;
    }
    setLoadingCompare(true);
    setError(null);
    api.post<ComparisonRow[]>(ENDPOINTS.HR.COMPARE(campaignId), { candidateIds: selectedIds })
      .then((data) => setRows(Array.isArray(data) ? data : []))
      .catch((err) => setError(err instanceof Error ? err.message : "Compare failed"))
      .finally(() => setLoadingCompare(false));
  }, [selectedIds, campaignId]);

  const radarData = useMemo(() => {
    const sectionMap = new Map<string, Record<string, number | string>>();
    rows.forEach((c, idx) => {
      const key = `c${idx + 1}`;
      c.sectionScores?.forEach((s) => {
        if (!sectionMap.has(s.sectionName)) sectionMap.set(s.sectionName, { skill: s.sectionName });
        sectionMap.get(s.sectionName)![key] = Math.round(s.percentage);
      });
    });
    return Array.from(sectionMap.values());
  }, [rows]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 4)));
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <Link to={`/hr/campaigns/${campaignId}`} className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Campaign
        </Link>
        <h1 className="text-2xl text-zinc-900">Candidate Comparison</h1>
        <p className="text-zinc-600 mt-1">Compare up to 4 candidates side by side</p>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg text-zinc-900">Select Candidates</h2>
          <span className="text-sm text-zinc-500">{selectedIds.length} of 4 selected</span>
        </div>
        {candidates.length === 0 ? (
          <p className="text-sm text-zinc-500">No applicants to compare yet.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {candidates.map((c) => (
              <button
                key={c.id}
                onClick={() => toggleSelect(c.id)}
                disabled={!selectedIds.includes(c.id) && selectedIds.length >= 4}
                className={`px-3 py-1.5 rounded-lg text-sm border transition-colors disabled:opacity-50 ${
                  selectedIds.includes(c.id) ? "bg-blue-50 border-blue-500 text-blue-700" : "bg-white border-zinc-300 text-zinc-700 hover:bg-zinc-50"
                }`}
              >
                <Plus className="w-3 h-3 inline mr-1" />
                {c.candidateName}
              </button>
            ))}
          </div>
        )}
      </div>

      {loadingCompare ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center text-sm text-zinc-500">Loading comparison…</div>
      ) : error ? (
        <div className="bg-white rounded-xl border border-red-200 p-10 text-center text-sm text-red-600">{error}</div>
      ) : rows.length === 0 ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center text-sm text-zinc-500">
          Select candidates above to compare.
        </div>
      ) : (
        <>
          {radarData.length > 2 && (
            <div className="bg-white rounded-xl border border-zinc-200 mb-6">
              <div className="p-6">
                <h2 className="text-lg text-zinc-900 mb-6">Skills Comparison</h2>
                <ResponsiveContainer width="100%" height={400}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#e4e4e7" />
                    <PolarAngleAxis dataKey="skill" tick={{ fill: "#71717a", fontSize: 12 }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#71717a" }} />
                    {rows.map((r, idx) => (
                      <Radar key={r.id} name={r.candidateName} dataKey={`c${idx + 1}`} stroke={COLORS[idx]} fill={COLORS[idx]} fillOpacity={0.2} />
                    ))}
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl border border-zinc-200 overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead className="bg-zinc-50">
                <tr>
                  <th className="text-left px-6 py-4 text-sm text-zinc-600">Metric</th>
                  {rows.map((c, idx) => (
                    <th key={c.id} className="text-left px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx] }} />
                        <div>
                          <div className="text-sm text-zinc-900">{c.candidateName}</div>
                          {c.experienceYears !== undefined && <div className="text-xs text-zinc-600">{c.experienceYears} years</div>}
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                <tr>
                  <td className="px-6 py-4 text-sm text-zinc-700">Overall Score</td>
                  {rows.map((c) => {
                    const max = Math.max(...rows.map((x) => x.overallScore));
                    return (
                      <td key={c.id} className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl text-zinc-900">{Math.round(c.overallScore)}%</span>
                          {c.overallScore === max && rows.length > 1 && (
                            <span className="px-2 py-0.5 bg-green-50 text-green-700 text-xs rounded">Highest</span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm text-zinc-700">Technical Score</td>
                  {rows.map((c) => (
                    <td key={c.id} className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="text-lg text-zinc-900">{Math.round(c.technicalScore ?? 0)}%</span>
                        <div className="w-24 h-2 bg-zinc-200 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-600 rounded-full" style={{ width: `${c.technicalScore ?? 0}%` }} />
                        </div>
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm text-zinc-700">Soft Skills Score</td>
                  {rows.map((c) => (
                    <td key={c.id} className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="text-lg text-zinc-900">{Math.round(c.softSkillsScore ?? 0)}%</span>
                        <div className="w-24 h-2 bg-zinc-200 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${c.softSkillsScore ?? 0}%` }} />
                        </div>
                      </div>
                    </td>
                  ))}
                </tr>
                {radarData.map((row) => (
                  <tr key={String(row.skill)}>
                    <td className="px-6 py-4 text-sm text-zinc-700">{String(row.skill)}</td>
                    {rows.map((c, idx) => (
                      <td key={c.id} className="px-6 py-4 text-sm text-zinc-900">
                        {row[`c${idx + 1}`] !== undefined ? `${row[`c${idx + 1}`]}%` : "—"}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td className="px-6 py-4 text-sm text-zinc-700">Assessment Time</td>
                  {rows.map((c) => (
                    <td key={c.id} className="px-6 py-4 text-sm text-zinc-900">{c.timeSpentMinutes ?? "—"} min</td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm text-zinc-700">Tab Switches</td>
                  {rows.map((c) => (
                    <td key={c.id} className="px-6 py-4 text-sm text-zinc-900">{c.tabSwitches ?? "—"}</td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-4"></td>
                  {rows.map((c) => (
                    <td key={c.id} className="px-6 py-4">
                      <Link to={`/hr/campaigns/${campaignId}/applicants/${c.id}`} className="inline-block px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors">
                        View Full Profile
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

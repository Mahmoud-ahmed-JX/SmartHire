import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Download, Mail, Star, TrendingUp } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { useToast } from "../../components/Toast";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

interface ShortlistCandidate {
  rank: number;
  id: string;
  candidateId?: string;
  candidateName: string;
  email: string;
  overallScore: number;
  technicalScore?: number;
  softSkillsScore?: number;
  experienceYears?: number;
  strengths?: string[];
}

export default function RankedShortlist() {
  const { id = "" } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const { data, loading, error, refetch } =
    useApiData<PagedOrArray<ShortlistCandidate>>(ENDPOINTS.HR.RANKED_SHORTLIST(id));

  const shortlist: ShortlistCandidate[] = useMemo(() => {
    if (!data) return [];
    return Array.isArray(data) ? data : data.items ?? [];
  }, [data]);

  const stats = useMemo(() => {
    if (shortlist.length === 0) return { count: 0, avgScore: 0, avgExp: 0 };
    const totalScore = shortlist.reduce((s, c) => s + c.overallScore, 0);
    const totalExp = shortlist.reduce((s, c) => s + (c.experienceYears ?? 0), 0);
    return {
      count: shortlist.length,
      avgScore: Math.round(totalScore / shortlist.length),
      avgExp: (totalExp / shortlist.length).toFixed(1),
    };
  }, [shortlist]);

  const handleGenerate = async () => {
    try {
      await api.post(ENDPOINTS.HR.GENERATE_RANKING(id));
      showToast("Ranking regenerated", "success");
      refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to regenerate", "error");
    }
  };

  const exportCsv = () => {
    const header = ["Rank", "Name", "Email", "Overall", "Technical", "SoftSkills", "Experience"];
    const rows = shortlist.map((c) => [
      c.rank, c.candidateName, c.email, Math.round(c.overallScore),
      Math.round(c.technicalScore ?? 0), Math.round(c.softSkillsScore ?? 0), c.experienceYears ?? "",
    ]);
    const csv = [header, ...rows].map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `shortlist-${id}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <Link to={`/hr/campaigns/${id}`} className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Campaign
        </Link>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl text-zinc-900">Ranked Shortlist</h1>
            <p className="text-zinc-600 mt-1">Top candidates automatically qualified based on threshold rules</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link to={`/hr/campaigns/${id}/compare`} className="flex items-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors text-sm">
              Compare
            </Link>
            <button onClick={handleGenerate} className="flex items-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors text-sm">
              Regenerate
            </button>
            <button onClick={exportCsv} className="flex items-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors text-sm">
              <Download className="w-4 h-4" />
              Export
            </button>
            <a
              href={`mailto:?bcc=${encodeURIComponent(shortlist.map((c) => c.email).filter(Boolean).join(","))}&subject=${encodeURIComponent("Interview Invitation")}`}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
            >
              <Mail className="w-4 h-4" />
              Send Invites
            </a>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-4">
            <Star className="w-5 h-5 text-green-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">{stats.count}</div>
          <div className="text-sm text-zinc-600">Qualified Candidates</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
            <TrendingUp className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">{stats.avgScore}%</div>
          <div className="text-sm text-zinc-600">Average Score</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
            <Star className="w-5 h-5 text-purple-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">{stats.avgExp}</div>
          <div className="text-sm text-zinc-600">Avg Experience (years)</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200">
        {loading ? (
          <div className="p-10 text-center text-sm text-zinc-500">Loading shortlist…</div>
        ) : error ? (
          <div className="p-10 text-center text-sm text-red-600">{error}</div>
        ) : shortlist.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">
            No candidates have qualified yet. Click "Regenerate" after threshold rules are applied.
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {shortlist.map((candidate) => (
              <div key={candidate.id} className="p-4 sm:p-6 hover:bg-zinc-50 transition-colors">
                <div className="flex items-start gap-4 sm:gap-6">
                  <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex-shrink-0">
                    <span className="text-lg text-white">#{candidate.rank}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                      <div>
                        <Link to={`/hr/campaigns/${id}/applicants/${candidate.id}`} className="text-lg text-zinc-900 hover:text-blue-600">
                          {candidate.candidateName}
                        </Link>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="text-sm text-zinc-600">{candidate.email}</span>
                          {candidate.experienceYears !== undefined && (
                            <>
                              <span className="text-sm text-zinc-600">•</span>
                              <span className="text-sm text-zinc-600">{candidate.experienceYears} years experience</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl text-zinc-900 mb-1">{Math.round(candidate.overallScore)}%</div>
                        <div className="text-xs text-zinc-600">Overall Score</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-zinc-600">Technical</span>
                          <span className="text-sm text-zinc-900">{Math.round(candidate.technicalScore ?? 0)}%</span>
                        </div>
                        <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-600 rounded-full" style={{ width: `${candidate.technicalScore ?? 0}%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-zinc-600">Soft Skills</span>
                          <span className="text-sm text-zinc-900">{Math.round(candidate.softSkillsScore ?? 0)}%</span>
                        </div>
                        <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${candidate.softSkillsScore ?? 0}%` }} />
                        </div>
                      </div>
                    </div>

                    {candidate.strengths && candidate.strengths.length > 0 && (
                      <div>
                        <div className="text-sm text-zinc-600 mb-2">Key Strengths</div>
                        <div className="flex flex-wrap gap-2">
                          {candidate.strengths.map((s) => (
                            <span key={s} className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded">{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="hidden lg:flex flex-col gap-2">
                    <Link to={`/hr/campaigns/${id}/applicants/${candidate.id}`} className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors text-center">
                      View Profile
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

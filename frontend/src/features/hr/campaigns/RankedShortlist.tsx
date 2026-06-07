import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Download, Mail, RefreshCw, Users } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { useToast } from "../../../app/components/Toast";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

interface RankedCandidate {
  finalRank: number;
  candidateFullName: string;
  candidateEmail: string;
  candidateProfileId: string;
  jobApplicationId: string;
  applicationStatus: string;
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

const STATUS_CLR: Record<string, string> = {
  StrongFit:      "#22c55e",
  GoodFit:        "#3b82f6",
  ReviewNeeded:   "#f59e0b",
  NotRecommended: "#ef4444",
};
const STATUS_LBL: Record<string, string> = {
  StrongFit:      "Strong Fit",
  GoodFit:        "Good Fit",
  ReviewNeeded:   "Review Needed",
  NotRecommended: "Not Recommended",
};
const MEDAL = ["🥇", "🥈", "🥉"];

export default function RankedShortlist() {
  const { id = "" } = useParams<{ id: string }>();
  const { showToast } = useToast();

  // Auto-generate on mount so the list is always up-to-date when you land here.
  // The shortlist fetch is held back (enabled: false) until generate completes.
  const [generating, setGenerating] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.post(ENDPOINTS.HR.GENERATE_RANKING(id))
      .catch(() => {})   // ignore errors — still show whatever is in the DB
      .finally(() => { setReady(true); setGenerating(false); });
  }, [id]);

  const { data, loading, error, refetch } =
    useApiData<PagedOrArray<RankedCandidate>>(
      ENDPOINTS.HR.RANKED_SHORTLIST(id),
      { enabled: ready }
    );

  const shortlist: RankedCandidate[] = (() => {
    if (!data) return [];
    return Array.isArray(data) ? data : (data as any).items ?? [];
  })();

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await api.post(ENDPOINTS.HR.GENERATE_RANKING(id));
      showToast("Ranking regenerated", "success");
      refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to regenerate", "error");
    } finally {
      setGenerating(false);
    }
  };

  const exportCsv = () => {
    const header = ["Rank","Name","Email","Final Score","Overall","Technical","Soft Skills","Recommendation"];
    const rows = shortlist.map((c) => [
      c.finalRank,
      c.candidateFullName,
      c.candidateEmail,
      c.finalScore?.toFixed(1) ?? "",
      c.overallScore?.toFixed(1) ?? "",
      c.technicalScore?.toFixed(1) ?? "",
      c.softSkillsScore?.toFixed(1) ?? "",
      STATUS_LBL[c.recommendationStatus] ?? c.recommendationStatus,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `shortlist-${id}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const top3Ids = shortlist.slice(0, 3).map((c) => c.candidateProfileId).join(",");

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <Link
          to={`/hr/campaigns/${id}`}
          className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Campaign
        </Link>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl text-zinc-900">Ranked Shortlist</h1>
            <p className="text-zinc-600 mt-1 text-sm">
              Ranked by composite score (Overall 50% · Technical 25% · Soft Skills 15% · Skill Match 10%)
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 w-full sm:w-auto">
            {shortlist.length > 1 && (
              <Link
                to={`/hr/campaigns/${id}/compare?candidateIds=${top3Ids}`}
                className="flex items-center justify-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors text-sm"
              >
                <Users className="w-4 h-4" />
                Compare Top 3
              </Link>
            )}
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="flex items-center justify-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors text-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${generating ? "animate-spin" : ""}`} />
              {generating ? "Generating..." : "Regenerate"}
            </button>
            <button
              onClick={exportCsv}
              className="flex items-center justify-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors text-sm"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            {shortlist.length > 0 && (
              <a
                href={`mailto:?bcc=${encodeURIComponent(shortlist.map((c) => c.candidateEmail).filter(Boolean).join(","))}&subject=${encodeURIComponent("Interview Invitation")}`}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                <Mail className="w-4 h-4" />
                Send Invites
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 overflow-x-auto">
        {loading ? (
          <div className="p-10 text-center text-sm text-zinc-500">Loading shortlist...</div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="text-sm text-red-600 mb-3">{error}</p>
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {generating ? "Generating..." : "Generate Ranking"}
            </button>
          </div>
        ) : shortlist.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-zinc-500 mb-3">
              No ranked results yet. Click "Regenerate" after threshold rules are applied.
            </p>
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {generating ? "Generating..." : "Generate Ranking"}
            </button>
          </div>
        ) : (
          <table className="w-full min-w-[700px]">
            <thead className="bg-zinc-50 border-b border-zinc-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs text-zinc-500 uppercase tracking-wide font-medium w-20">Rank</th>
                <th className="text-left px-4 py-3 text-xs text-zinc-500 uppercase tracking-wide font-medium">Candidate</th>
                <th className="text-left px-4 py-3 text-xs text-zinc-500 uppercase tracking-wide font-medium">Final Score</th>
                <th className="text-left px-4 py-3 text-xs text-zinc-500 uppercase tracking-wide font-medium">Overall</th>
                <th className="text-left px-4 py-3 text-xs text-zinc-500 uppercase tracking-wide font-medium">Technical</th>
                <th className="text-left px-4 py-3 text-xs text-zinc-500 uppercase tracking-wide font-medium">Soft Skills</th>
                <th className="text-left px-4 py-3 text-xs text-zinc-500 uppercase tracking-wide font-medium">Recommendation</th>
                <th className="px-4 py-3 w-28"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {shortlist.map((c) => {
                const statusColor = STATUS_CLR[c.recommendationStatus] ?? "#3b82f6";
                return (
                  <tr
                    key={c.candidateProfileId || c.jobApplicationId}
                    className={`hover:bg-zinc-50 transition-colors ${c.finalRank <= 3 ? "bg-amber-50/30" : ""}`}
                  >
                    <td className="px-4 py-4 text-center">
                      {c.finalRank <= 3 ? (
                        <span className="text-xl">{MEDAL[c.finalRank - 1]}</span>
                      ) : (
                        <span className="text-sm text-zinc-600">#{c.finalRank}</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
                          {c.candidateFullName ? c.candidateFullName.slice(0, 2).toUpperCase() : "?"}
                        </div>
                        <div>
                          <div className="text-sm text-zinc-900 font-medium">{c.candidateFullName || "Unknown"}</div>
                          <div className="text-xs text-zinc-500">{c.candidateEmail || ""}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-base font-medium text-zinc-900">{c.finalScore?.toFixed(1) ?? "-"}%</span>
                    </td>
                    <td className="px-4 py-4 text-sm text-zinc-700">{c.overallScore?.toFixed(1) ?? "-"}%</td>
                    <td className="px-4 py-4 text-sm text-zinc-700">{c.technicalScore?.toFixed(1) ?? "-"}%</td>
                    <td className="px-4 py-4 text-sm text-zinc-700">{c.softSkillsScore?.toFixed(1) ?? "-"}%</td>
                    <td className="px-4 py-4">
                      <span
                        className="px-2.5 py-1 rounded-full text-xs font-medium"
                        style={{ color: statusColor, background: statusColor + "18" }}
                      >
                        {STATUS_LBL[c.recommendationStatus] ?? c.recommendationStatus ?? "Unknown"}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Link
                        to={`/hr/campaigns/${id}/applicants/${c.jobApplicationId}?from=shortlist`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap"
                      >
                        View Profile
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

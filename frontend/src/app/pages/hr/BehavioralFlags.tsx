import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertTriangle, Search, ShieldAlert, BarChart3, TrendingDown, ChevronDown, ChevronUp, CheckCircle2
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { useToast } from "../../components/Toast";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

interface CampaignListItem {
  id: string;
  title: string;
}

interface BehavioralFlagDto {
  id: string;
  candidateId: string;
  candidateName: string;
  campaignTitle?: string;
  appliedAt?: string;
  overallScore?: number;
  integrityScore?: number;
  timeSpentMinutes?: number;
  tabSwitches?: number;
  focusLosses?: number;
  answerChanges?: number;
  resolved?: boolean;
  flags?: { type: string; severity: "high" | "medium" | "low"; value: number | string; threshold?: number }[];
}

const FLAG_LABELS: Record<string, string> = {
  "tab-switches": "Tab Switching",
  "tab-switch": "Tab Switching",
  "answer-changes": "High Answer Revision",
  "focus-loss": "Frequent Focus Loss",
  "focus-losses": "Frequent Focus Loss",
  "suspicious-timing": "Suspicious Timing",
  "copy-paste": "Copy-Paste Detected",
};

function severityColor(sev: string): string {
  if (sev === "high") return "bg-red-50 text-red-700 border-red-200";
  if (sev === "medium") return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-zinc-50 text-zinc-700 border-zinc-200";
}

function initials(name: string): string {
  return name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
}

export default function BehavioralFlags() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const campaignId = searchParams.get("campaignId") ?? "";

  const { data: campaignsRaw } = useApiData<PagedOrArray<CampaignListItem>>(ENDPOINTS.HR.CAMPAIGNS);
  const { data: flagsRaw, loading, error, refetch } = useApiData<PagedOrArray<BehavioralFlagDto>>(
    campaignId ? ENDPOINTS.HR.BEHAVIORAL_FLAGS(campaignId) : "",
    { enabled: Boolean(campaignId) }
  );

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<"all" | "high" | "medium">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const campaigns = useMemo<CampaignListItem[]>(() => {
    if (!campaignsRaw) return [];
    return Array.isArray(campaignsRaw) ? campaignsRaw : campaignsRaw.items ?? [];
  }, [campaignsRaw]);

  const flags: BehavioralFlagDto[] = useMemo(() => {
    if (!flagsRaw) return [];
    return Array.isArray(flagsRaw) ? flagsRaw : flagsRaw.items ?? [];
  }, [flagsRaw]);

  const filtered = useMemo(() => {
    return flags.filter((c) => {
      if (filterSeverity !== "all") {
        const hasMatch = c.flags?.some((f) => f.severity === filterSeverity);
        if (!hasMatch) return false;
      }
      if (searchQuery && !c.candidateName.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  }, [flags, filterSeverity, searchQuery]);

  const flagTypeBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    flags.forEach((c) => {
      c.flags?.forEach((f) => {
        const label = FLAG_LABELS[f.type] ?? f.type;
        map.set(label, (map.get(label) ?? 0) + 1);
      });
    });
    return Array.from(map.entries()).map(([type, count]) => ({ type, count }));
  }, [flags]);

  const integrityDist = useMemo(() => {
    const buckets = [
      { range: "0–20", label: "Critical", count: 0 },
      { range: "21–40", label: "High Risk", count: 0 },
      { range: "41–60", label: "Moderate", count: 0 },
      { range: "61–80", label: "Low Risk", count: 0 },
      { range: "81–100", label: "Clean", count: 0 },
    ];
    flags.forEach((c) => {
      const score = c.integrityScore ?? 100;
      if (score <= 20) buckets[0].count++;
      else if (score <= 40) buckets[1].count++;
      else if (score <= 60) buckets[2].count++;
      else if (score <= 80) buckets[3].count++;
      else buckets[4].count++;
    });
    return buckets;
  }, [flags]);

  const handleResolve = async (flagId: string) => {
    try {
      await api.post(ENDPOINTS.HR.RESOLVE_FLAG(flagId));
      showToast("Flag resolved", "success");
      refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Resolve failed", "error");
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
            <ShieldAlert className="w-5 h-5 text-red-600" />
          </div>
          <h1 className="text-xl sm:text-2xl text-zinc-900">Behavioral Flags</h1>
        </div>
        <p className="text-sm text-zinc-600">Candidates whose assessment behavior was flagged. Each flag is a signal — review holistically.</p>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 p-4 mb-6 flex flex-col sm:flex-row gap-3 sm:items-center">
        <label className="text-sm text-zinc-700">Campaign:</label>
        <select
          value={campaignId}
          onChange={(e) => setSearchParams(e.target.value ? { campaignId: e.target.value } : {})}
          className="flex-1 sm:max-w-xs px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select a campaign…</option>
          {campaigns.map((c) => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </select>
        {!campaignId && (
          <p className="text-xs text-amber-700 sm:ml-auto">
            Backend exposes flags per campaign only — see GAPS.md for a proposed global endpoint.
          </p>
        )}
      </div>

      {!campaignId ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center text-sm text-zinc-500">
          Select a campaign above to view behavioral flags.
        </div>
      ) : loading ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center text-sm text-zinc-500">Loading flags…</div>
      ) : error ? (
        <div className="bg-white rounded-xl border border-red-200 p-10 text-center text-sm text-red-600">{error}</div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6">
            <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-4 h-4 text-zinc-500" />
                <h2 className="text-base text-zinc-700">Flag Type Breakdown</h2>
              </div>
              {flagTypeBreakdown.length > 0 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={flagTypeBreakdown} layout="vertical" margin={{ left: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis dataKey="type" type="category" tick={{ fontSize: 11 }} width={110} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#ef4444" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[240px] flex items-center justify-center text-sm text-zinc-500">No flags recorded</div>
              )}
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
              <div className="flex items-center gap-2 mb-4">
                <TrendingDown className="w-4 h-4 text-zinc-500" />
                <h2 className="text-base text-zinc-700">Integrity Score Distribution</h2>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={integrityDist}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                  <XAxis dataKey="range" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-zinc-200">
            <div className="p-4 border-b border-zinc-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search candidate…"
                  className="w-full pl-10 pr-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <select value={filterSeverity} onChange={(e) => setFilterSeverity(e.target.value as typeof filterSeverity)} className="px-3 py-2 border border-zinc-300 rounded-lg text-sm">
                <option value="all">All severities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
              </select>
            </div>

            {filtered.length === 0 ? (
              <div className="p-10 text-center text-sm text-zinc-500">No flagged candidates for this campaign.</div>
            ) : (
              <div className="divide-y divide-zinc-100">
                {filtered.map((c) => {
                  const isOpen = expandedId === c.id;
                  return (
                    <div key={c.id} className="p-4 sm:p-6">
                      <button onClick={() => setExpandedId(isOpen ? null : c.id)} className="w-full flex items-start gap-4 text-left">
                        <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-red-700 flex-shrink-0">
                          {initials(c.candidateName)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <div>
                              <div className="text-sm text-zinc-900">{c.candidateName}</div>
                              <div className="text-xs text-zinc-500">{c.appliedAt?.slice(0, 10)}</div>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                              {c.overallScore !== undefined && (
                                <span className="text-zinc-700">Score: <span className="text-zinc-900">{Math.round(c.overallScore)}%</span></span>
                              )}
                              {c.integrityScore !== undefined && (
                                <span className="text-zinc-700">Integrity: <span className={c.integrityScore < 50 ? "text-red-600" : "text-zinc-900"}>{Math.round(c.integrityScore)}%</span></span>
                              )}
                            </div>
                          </div>
                          {c.flags && c.flags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {c.flags.map((f, idx) => (
                                <span key={idx} className={`px-2 py-1 text-xs rounded border ${severityColor(f.severity)}`}>
                                  {FLAG_LABELS[f.type] ?? f.type}: {typeof f.value === "number" && f.threshold ? `${f.value} / max ${f.threshold}` : String(f.value)}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        {isOpen ? <ChevronUp className="w-4 h-4 text-zinc-400" /> : <ChevronDown className="w-4 h-4 text-zinc-400" />}
                      </button>

                      {isOpen && (
                        <div className="mt-4 pt-4 border-t border-zinc-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                          <div>
                            <div className="text-xs text-zinc-500">Time spent</div>
                            <div className="text-zinc-900">{c.timeSpentMinutes ?? "—"} min</div>
                          </div>
                          <div>
                            <div className="text-xs text-zinc-500">Tab switches</div>
                            <div className="text-zinc-900">{c.tabSwitches ?? "—"}</div>
                          </div>
                          <div>
                            <div className="text-xs text-zinc-500">Focus loss</div>
                            <div className="text-zinc-900">{c.focusLosses ?? "—"}</div>
                          </div>
                          <div>
                            <div className="text-xs text-zinc-500">Answer changes</div>
                            <div className="text-zinc-900">{c.answerChanges ?? "—"}</div>
                          </div>
                          <div className="col-span-2 sm:col-span-4 flex items-center gap-3 mt-2">
                            <Link to={`/hr/campaigns/${campaignId}/applicants/${c.candidateId}`} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                              View Candidate
                            </Link>
                            {!c.resolved && (
                              <button onClick={() => handleResolve(c.id)} className="flex items-center gap-2 px-4 py-2 border border-green-300 text-green-700 rounded-lg hover:bg-green-50 text-sm">
                                <CheckCircle2 className="w-4 h-4" />
                                Mark Resolved
                              </button>
                            )}
                            {c.resolved && (
                              <span className="flex items-center gap-2 text-sm text-green-700">
                                <CheckCircle2 className="w-4 h-4" />
                                Resolved
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-900">
          Behavioral signals are not verdicts. Review candidates holistically and check the assessment results before making decisions.
        </p>
      </div>
    </div>
  );
}

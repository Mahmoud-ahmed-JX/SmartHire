import { useMemo, useState } from "react";
import { BarChart3, Users, TrendingUp, Clock, Target, Award, Filter } from "lucide-react";
import {
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

interface HROverview {
  totalCampaigns: number;
  activeCampaigns: number;
  totalApplicants: number;
  overallPassRate: number;
  overallCompletionRate: number;
  averageOverallScore: number;
  averageTimeToHireDays?: number | null;
}

interface CampaignStat {
  campaignId: string;
  campaignTitle: string;
  totalApplicants: number;
  completionRate: number;
  passRate: number;
  averageScore: number;
  qualifiedApplicants?: number;
}

interface SectionStat {
  sectionName: string;
  averageScore: number;
  passRate: number;
  attemptCount?: number;
}

interface BehavioralStat {
  totalFlaggedCandidates?: number;
  averageIntegrityScore?: number;
  totalFlags?: number;
}

function toArray<T>(d: PagedOrArray<T> | undefined): T[] {
  if (!d) return [];
  return Array.isArray(d) ? d : d.items ?? [];
}

export default function HRAnalytics() {
  const [activeTab, setActiveTab] = useState<"overview" | "sections" | "campaigns">("overview");
  const [timeFilter, setTimeFilter] = useState("6m");

  const { data: overview, loading: lOverview } = useApiData<HROverview>(ENDPOINTS.HR.ANALYTICS_OVERVIEW);
  const { data: campaignStatsRaw, loading: lCamp } = useApiData<PagedOrArray<CampaignStat>>(ENDPOINTS.HR.ANALYTICS_CAMPAIGNS);
  const { data: sectionStatsRaw, loading: lSec } = useApiData<PagedOrArray<SectionStat>>(ENDPOINTS.HR.ANALYTICS_SECTIONS);
  const { data: behavioral } = useApiData<BehavioralStat>(ENDPOINTS.HR.ANALYTICS_BEHAVIORAL);

  const campaignStats = toArray(campaignStatsRaw);
  const sectionStats = toArray(sectionStatsRaw);

  const scoreDistribution = useMemo(() => {
    const buckets = [
      { range: "0–20%", count: 0 },
      { range: "21–40%", count: 0 },
      { range: "41–60%", count: 0 },
      { range: "61–80%", count: 0 },
      { range: "81–100%", count: 0 },
    ];
    campaignStats.forEach((c) => {
      const s = c.averageScore;
      if (s <= 20) buckets[0].count += c.totalApplicants;
      else if (s <= 40) buckets[1].count += c.totalApplicants;
      else if (s <= 60) buckets[2].count += c.totalApplicants;
      else if (s <= 80) buckets[3].count += c.totalApplicants;
      else buckets[4].count += c.totalApplicants;
    });
    return buckets;
  }, [campaignStats]);

  const funnelData = useMemo(() => {
    const totalApplicants = overview?.totalApplicants ?? 0;
    const completed = Math.round(totalApplicants * (overview?.overallCompletionRate ?? 0) / 100);
    const qualified = Math.round(totalApplicants * (overview?.overallPassRate ?? 0) / 100);
    return [
      { name: "Applied", value: totalApplicants, fill: "#3b82f6" },
      { name: "Assessment Completed", value: completed, fill: "#8b5cf6" },
      { name: "Passed Threshold", value: qualified, fill: "#22c55e" },
    ].filter((s) => s.value > 0);
  }, [overview]);

  const campaignComparison = useMemo(() => {
    return campaignStats.map((c) => ({
      campaign: c.campaignTitle?.slice(0, 18) ?? "—",
      applications: c.totalApplicants,
      qualified: c.qualifiedApplicants ?? Math.round((c.totalApplicants * c.passRate) / 100),
      avgScore: Math.round(c.averageScore),
      passRate: Number(c.passRate.toFixed(1)),
    }));
  }, [campaignStats]);

  const qualityRadar = useMemo(() => {
    return [
      { metric: "Completion Rate", score: Math.round(overview?.overallCompletionRate ?? 0) },
      { metric: "Pass Rate", score: Math.round(overview?.overallPassRate ?? 0) },
      { metric: "Avg Score", score: Math.round(overview?.averageOverallScore ?? 0) },
      { metric: "Integrity", score: Math.round(behavioral?.averageIntegrityScore ?? 100) },
    ];
  }, [overview, behavioral]);

  const loading = lOverview || lCamp || lSec;

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-zinc-50 min-h-screen">
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl text-zinc-900">Hiring Analytics Dashboard</h1>
            <p className="text-zinc-600 mt-1">Campaign-level insights — pass rates, score distributions, and section performance</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 bg-white border border-zinc-200 rounded-lg p-1">
              {["1m", "3m", "6m", "1y"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeFilter(t)}
                  className={`px-3 py-1.5 rounded-md text-sm transition-colors ${timeFilter === t ? "bg-blue-600 text-white" : "text-zinc-600 hover:bg-zinc-50"}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <button className="flex items-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-sm">
              <Filter className="w-4 h-4" />
              Filter
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <KpiCard icon={Users} bg="bg-blue-100" color="text-blue-600" val={overview?.totalApplicants?.toLocaleString() ?? "—"} label="Total Applicants" />
        <KpiCard icon={TrendingUp} bg="bg-green-100" color="text-green-600" val={overview ? `${overview.overallCompletionRate.toFixed(1)}%` : "—"} label="Completion Rate" />
        <KpiCard icon={Target} bg="bg-indigo-100" color="text-indigo-600" val={overview ? `${overview.overallPassRate.toFixed(1)}%` : "—"} label="Pass Rate" />
        <KpiCard icon={Award} bg="bg-purple-100" color="text-purple-600" val={overview ? `${overview.averageOverallScore.toFixed(1)}%` : "—"} label="Avg Score" />
        <KpiCard
          icon={Clock}
          bg="bg-amber-100"
          color="text-amber-600"
          val={overview?.averageTimeToHireDays != null ? `${overview.averageTimeToHireDays.toFixed(1)} days` : "—"}
          label="Time to Hire"
          sub={overview?.averageTimeToHireDays == null ? "No hires yet" : "Avg per hire"}
        />
        <KpiCard icon={BarChart3} bg="bg-red-100" color="text-red-600" val={behavioral?.totalFlaggedCandidates?.toString() ?? "—"} label="Flagged Candidates" />
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-white border border-zinc-200 rounded-lg p-1 w-fit mb-6 overflow-x-auto">
        {[
          { id: "overview", label: "Overview" },
          { id: "sections", label: "Section Performance" },
          { id: "campaigns", label: "Campaign Comparison" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-4 py-2 rounded-md text-sm transition-colors whitespace-nowrap ${activeTab === tab.id ? "bg-blue-600 text-white" : "text-zinc-600 hover:bg-zinc-50"}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center text-sm text-zinc-500">Loading analytics…</div>
      )}

      {!loading && activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-1">Hiring Funnel</h2>
              <p className="text-sm text-zinc-500 mb-4">Applied → Qualified pipeline</p>
              {funnelData.length > 0 ? (
                <div className="space-y-2">
                  {funnelData.map((stage, i) => {
                    const pct = Math.round((stage.value / funnelData[0].value) * 100);
                    const dropRate = i > 0 ? Math.round(((funnelData[i - 1].value - stage.value) / funnelData[i - 1].value) * 100) : 0;
                    return (
                      <div key={stage.name}>
                        {i > 0 && (
                          <div className="flex items-center gap-2 py-1 pl-4">
                            <div className="w-px h-3 bg-zinc-300" />
                            <span className="text-xs text-zinc-400">-{dropRate}% drop-off</span>
                          </div>
                        )}
                        <div className="flex items-center gap-3">
                          <div className="w-36 text-right text-xs text-zinc-600 flex-shrink-0">{stage.name}</div>
                          <div className="flex-1 relative h-8">
                            <div className="h-full rounded-lg flex items-center justify-end px-3 transition-all" style={{ width: `${pct}%`, backgroundColor: stage.fill + "33", border: `1.5px solid ${stage.fill}` }}>
                              <span className="text-xs font-medium" style={{ color: stage.fill }}>{stage.value.toLocaleString()}</span>
                            </div>
                          </div>
                          <div className="w-10 text-xs text-zinc-500 flex-shrink-0">{pct}%</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-sm text-zinc-500">No funnel data yet</div>
              )}
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-1">Score Distribution</h2>
              <p className="text-sm text-zinc-500 mb-4">Candidates by average score bucket (rolled up from campaigns)</p>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={scoreDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                  <XAxis dataKey="range" stroke="#71717a" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#71717a" tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {scoreDistribution.map((_, i) => (
                      <Cell key={i} fill={i < 2 ? "#ef4444" : i < 3 ? "#f59e0b" : i < 4 ? "#3b82f6" : "#22c55e"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-1">Hiring Quality Radar</h2>
              <p className="text-sm text-zinc-500 mb-4">Key quality dimensions of your hiring pipeline</p>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={qualityRadar}>
                  <PolarGrid stroke="#e4e4e7" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: "#71717a" }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: "#a1a1aa" }} />
                  <Radar dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-1">Top Campaigns by Applicants</h2>
              <p className="text-sm text-zinc-500 mb-4">Volume per campaign</p>
              {campaignComparison.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={campaignComparison.slice(0, 8)} layout="vertical" margin={{ left: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis dataKey="campaign" type="category" tick={{ fontSize: 11 }} width={120} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="applications" name="Applications" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="qualified" name="Qualified" fill="#22c55e" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-sm text-zinc-500">No campaign data yet</div>
              )}
            </div>
          </div>
        </div>
      )}

      {!loading && activeTab === "sections" && (
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <h2 className="text-lg text-zinc-900 mb-6">Section Performance</h2>
          {sectionStats.length === 0 ? (
            <div className="h-[300px] flex items-center justify-center text-sm text-zinc-500">No section data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={sectionStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="sectionName" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="averageScore" name="Avg Score (%)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="passRate" name="Pass Rate (%)" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      {!loading && activeTab === "campaigns" && (
        <div className="bg-white rounded-xl border border-zinc-200 overflow-x-auto">
          {campaignComparison.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-500">No campaign data yet</div>
          ) : (
            <table className="w-full min-w-[600px]">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr>
                  <th className="text-left px-6 py-3 text-sm text-zinc-600">Campaign</th>
                  <th className="text-right px-6 py-3 text-sm text-zinc-600">Applications</th>
                  <th className="text-right px-6 py-3 text-sm text-zinc-600">Qualified</th>
                  <th className="text-right px-6 py-3 text-sm text-zinc-600">Avg Score</th>
                  <th className="text-right px-6 py-3 text-sm text-zinc-600">Pass Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {campaignComparison.map((c) => (
                  <tr key={c.campaign}>
                    <td className="px-6 py-4 text-sm text-zinc-900">{c.campaign}</td>
                    <td className="px-6 py-4 text-sm text-zinc-900 text-right">{c.applications}</td>
                    <td className="px-6 py-4 text-sm text-zinc-900 text-right">{c.qualified}</td>
                    <td className="px-6 py-4 text-sm text-zinc-900 text-right">{c.avgScore}%</td>
                    <td className="px-6 py-4 text-sm text-zinc-900 text-right">{c.passRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

function KpiCard({ icon: Icon, bg, color, val, label, sub }: { icon: typeof Users; bg: string; color: string; val: string; label: string; sub?: string }) {
  return (
    <div className="bg-white p-5 rounded-xl border border-zinc-200">
      <div className={`w-9 h-9 ${bg} rounded-lg flex items-center justify-center mb-3`}>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <div className="text-2xl text-zinc-900 mb-1">{val}</div>
      <div className="text-xs text-zinc-500 mb-1">{label}</div>
      {sub && <div className="text-xs text-zinc-500">{sub}</div>}
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Users, TrendingUp, Clock, BarChart3, Plus, FileText } from "lucide-react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";

interface HROverview {
  totalCampaigns: number;
  activeCampaigns: number;
  totalApplicants: number;
  overallPassRate: number;
  overallCompletionRate: number;
  averageOverallScore: number;
}
interface DashboardDto {
  totalCampaigns: number;
  activeCampaigns: number;
  totalApplicants: number;
  pendingReview: number;
  overallPassRate: number;
}
interface CampaignStat {
  campaignId: string;
  campaignTitle: string;
  totalApplicants: number;
  completionRate: number;
  passRate: number;
  averageScore: number;
}

interface RecentApplicant {
  id: string;
  candidateId: string;
  candidateName: string;
  role: string;
  campaignId: string;
  score: number;
  status: "qualified" | "review" | "rejected" | string;
  submittedAt: string;
}

export default function HRDashboard() {
  const { data: overview } = useApiData<HROverview>(ENDPOINTS.HR.ANALYTICS_OVERVIEW);
  const { data: dashboard } = useApiData<DashboardDto>(ENDPOINTS.HR.DASHBOARD);

  const [campaignStats, setCampaignStats] = useState<CampaignStat[]>([]);
  const [recent, setRecent] = useState<RecentApplicant[]>([]);

  useEffect(() => {
    api.get<CampaignStat[] | { items: CampaignStat[] }>(ENDPOINTS.HR.ANALYTICS_CAMPAIGNS)
      .then((d) => {
        const arr = Array.isArray(d) ? d : (d as { items?: CampaignStat[] })?.items ?? [];
        setCampaignStats(arr);
      })
      .catch(() => setCampaignStats([]));
  }, []);

  useEffect(() => {
    api.get<RecentApplicant[] | { items: RecentApplicant[] }>(ENDPOINTS.HR.RECENT_APPLICANTS + "?limit=5")
      .then((d) => {
        const arr = Array.isArray(d) ? d : (d as { items?: RecentApplicant[] })?.items ?? [];
        setRecent(arr);
      })
      .catch(() => setRecent([]));
  }, []);

  const applicationTrend = campaignStats.slice(0, 6).map((c, i) => ({
    month: c.campaignTitle?.slice(0, 8) ?? `Camp ${i + 1}`,
    applications: c.totalApplicants,
  }));

  const campaignPerformance = campaignStats.slice(0, 6).map((c) => ({
    name: c.campaignTitle ?? "—",
    applicants: c.totalApplicants,
    qualified: Math.round((c.totalApplicants * c.passRate) / 100),
  }));

  const activeCampaigns = overview?.activeCampaigns ?? dashboard?.activeCampaigns ?? 0;
  const totalApplicants = overview?.totalApplicants ?? dashboard?.totalApplicants ?? 0;
  const qualifiedCount = Math.round(((overview?.totalApplicants ?? 0) * (overview?.overallPassRate ?? 0)) / 100);
  const pendingReview = dashboard?.pendingReview ?? 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl text-zinc-900">Dashboard</h1>
          <p className="text-sm sm:text-base text-zinc-600 mt-1">Overview of your hiring activity</p>
        </div>
        <Link
          to="/hr/campaigns/create"
          className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New Campaign
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">{activeCampaigns}</div>
          <div className="text-sm text-zinc-600">Active Campaigns</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-indigo-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">{totalApplicants.toLocaleString()}</div>
          <div className="text-sm text-zinc-600">Total Applicants</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">{qualifiedCount}</div>
          <div className="text-sm text-zinc-600">Qualified Candidates</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">{pendingReview}</div>
          <div className="text-sm text-zinc-600">Pending Review</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="lg:col-span-2 bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <div>
              <h2 className="text-base sm:text-lg text-zinc-900">Application Trend</h2>
              <p className="text-xs sm:text-sm text-zinc-600">Applicants per campaign</p>
            </div>
            <BarChart3 className="w-5 h-5 text-zinc-400" />
          </div>
          {applicationTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={applicationTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="month" stroke="#71717a" tick={{ fontSize: 12 }} />
                <YAxis stroke="#71717a" tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="applications" stroke="#2563eb" fill="#3b82f6" fillOpacity={0.2} id="area-applications" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-sm text-zinc-500">No campaign data yet</div>
          )}
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <h2 className="text-base sm:text-lg text-zinc-900 mb-2">Quick Actions</h2>
          <p className="text-xs sm:text-sm text-zinc-600 mb-4 sm:mb-6">Common tasks</p>
          <div className="space-y-3">
            <Link
              to="/hr/campaigns/create"
              className="block px-4 py-3 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <div className="text-sm text-zinc-900">Create Campaign</div>
              <div className="text-xs text-zinc-600 mt-1">Post a new job opening</div>
            </Link>
            <Link
              to="/hr/assessments/create"
              className="block px-4 py-3 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                <div className="text-sm text-zinc-900">Build Assessment</div>
              </div>
              <div className="text-xs text-zinc-600 mt-1">Create reusable test</div>
            </Link>
            <Link
              to="/hr/analytics"
              className="block px-4 py-3 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <div className="text-sm text-zinc-900">View Analytics</div>
              <div className="text-xs text-zinc-600 mt-1">Deep dive into metrics</div>
            </Link>
            <Link
              to="/hr/anti-cheat"
              className="block px-4 py-3 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <div className="text-sm text-zinc-900">Anti-Cheat Config</div>
              <div className="text-xs text-zinc-600 mt-1">Configure security settings</div>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <h2 className="text-base sm:text-lg text-zinc-900 mb-4 sm:mb-6">Campaign Performance</h2>
          {campaignPerformance.length > 0 ? (
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="min-w-[400px] px-4 sm:px-0">
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={campaignPerformance}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                    <XAxis dataKey="name" stroke="#71717a" tick={{ fontSize: 10 }} angle={-15} textAnchor="end" height={80} />
                    <YAxis stroke="#71717a" tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="applicants" fill="#3b82f6" radius={[4, 4, 0, 0]} id="bar-applicants" />
                    <Bar dataKey="qualified" fill="#22c55e" radius={[4, 4, 0, 0]} id="bar-qualified" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-sm text-zinc-500">No campaign data yet</div>
          )}
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-base sm:text-lg text-zinc-900">Recent Applications</h2>
            <Link to="/hr/campaigns" className="text-sm text-blue-600 hover:text-blue-700">
              View all
            </Link>
          </div>
          {recent.length > 0 ? (
            <div className="space-y-3">
              {recent.map((app) => (
                <Link
                  key={app.id}
                  to={`/hr/campaigns/${app.campaignId}/applicants/${app.id}`}
                  className="flex items-start justify-between gap-3 py-3 border-b border-zinc-100 last:border-0 hover:bg-zinc-50 -mx-2 px-2 rounded"
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-zinc-900">{app.candidateName}</div>
                    <div className="text-xs text-zinc-500">{app.role}</div>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-3">
                    <div className="text-sm text-zinc-900">{app.score}%</div>
                    <span
                      className={`px-2 py-1 text-xs rounded ${
                        app.status === "qualified"
                          ? "bg-green-50 text-green-700"
                          : app.status === "review"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="h-[180px] flex items-center justify-center text-sm text-zinc-500 text-center px-4">
              No recent applications yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

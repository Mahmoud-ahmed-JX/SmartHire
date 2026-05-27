import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { BriefcaseIcon, UsersIcon, TrendingUpIcon, ClockIcon, BarChart3Icon, FileTextIcon, PlusIcon } from "../../../components/Icons";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import { ApiError } from "../../../components/ApiStates";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import styles from "./HRDashboard.module.css";

interface CampaignStat { campaignId: string; campaignTitle: string; totalApplicants: number; completionRate: number; passRate: number; averageScore: number; }
interface HROverview {
  totalCampaigns: number; activeCampaigns: number; totalApplicants: number;
  overallPassRate: number; overallCompletionRate: number; averageOverallScore: number;
}
interface DashboardDto { totalCampaigns: number; activeCampaigns: number; totalApplicants: number; pendingReview: number; overallPassRate: number; }
interface MonthlyPoint { month: string; applications: number; assessed: number; qualified: number; hired: number; }
interface RecentApplicant { id: string; candidateName: string; campaign: string; score: number; status: string; date: string; }

export default function HRDashboard() {
  const { data: overview, loading, error, refetch } = useApiData<HROverview>(ENDPOINTS.HR.ANALYTICS_OVERVIEW);
  const { data: dashboard, loading: ld } = useApiData<DashboardDto>(ENDPOINTS.HR.DASHBOARD);

  const [trend, setTrend]   = useState<MonthlyPoint[]>([]);
  const [recent, setRecent] = useState<RecentApplicant[]>([]);
  useEffect(() => {
    api.get<CampaignStat[] | { items: CampaignStat[] }>(ENDPOINTS.HR.ANALYTICS_CAMPAIGNS)
      .then(d => {
        const arr = Array.isArray(d) ? d : (d as any)?.items ?? [];
        setTrend(arr.slice(0, 6).map((c: CampaignStat, i: number) => ({
          month: c.campaignTitle?.slice(0, 8) ?? `Camp ${i+1}`,
          applications: c.totalApplicants,
          assessed: Math.round(c.totalApplicants * c.completionRate / 100),
          qualified: Math.round(c.totalApplicants * c.passRate / 100),
          hired: 0,
        })));
      }).catch(() => {});
  }, []);

  if (loading || ld) return <DashboardSkeleton />;
  if (error)         return <ApiError message={error} onRetry={refetch} />;

  const stats = {
    activeCampaigns:     { value: overview?.activeCampaigns ?? 0,    change: "" },
    totalApplicants:     { value: overview?.totalApplicants ?? 0,     change: "" },
    qualifiedCandidates: { value: Math.round((overview?.totalApplicants ?? 0) * (overview?.overallPassRate ?? 0) / 100), change: "" },
    avgScore:            { value: `${overview?.averageOverallScore?.toFixed(1) ?? 0}%`, change: "" },
  };

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div>
          <h1 className={styles.pageTitle}>Dashboard</h1>
          <p className={styles.pageSubtitle}>Overview of your hiring activity</p>
        </div>
        <Link to="/hr/campaigns/create" className={styles.newCampaignBtn}>
          <PlusIcon size={16} /> New Campaign
        </Link>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statTop}><div className={`${styles.statIcon} ${styles.iconBlue}`}><BriefcaseIcon size={20} className={styles.iconBlueInner} /></div></div>
          <div className={styles.statNum}>{stats.activeCampaigns.value}</div>
          <div className={styles.statLabel}>Active Campaigns</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statTop}><div className={`${styles.statIcon} ${styles.iconIndigo}`}><UsersIcon size={20} className={styles.iconIndigoInner} /></div></div>
          <div className={styles.statNum}>{stats.totalApplicants.value.toLocaleString()}</div>
          <div className={styles.statLabel}>Total Applicants</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statTop}><div className={`${styles.statIcon} ${styles.iconGreen}`}><TrendingUpIcon size={20} className={styles.iconGreenInner} /></div></div>
          <div className={styles.statNum}>{stats.qualifiedCandidates.value}</div>
          <div className={styles.statLabel}>Qualified Candidates</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statTop}><div className={`${styles.statIcon} ${styles.iconAmber}`}><ClockIcon size={20} className={styles.iconAmberInner} /></div></div>
          <div className={styles.statNum}>{dashboard?.pendingReview ?? 0}</div>
          <div className={styles.statLabel}>Pending Review</div>
        </div>
      </div>

      {/* ── Charts ── */}
      {trend.length > 0 && (
        <div className={styles.midGrid}>
          <div className={styles.chartCard}>
            <div className={styles.cardHeader}>
              <div>
                <div className={styles.cardTitle}>Application Trend</div>
                <div className={styles.cardSub}>Applicants vs. qualified per campaign</div>
              </div>
              <Link to="/hr/analytics" className={styles.viewLink}>Full Analytics →</Link>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="appGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="qualGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="applications" name="Applications" stroke="#3b82f6" fill="url(#appGrad)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="qualified" name="Qualified" stroke="#10b981" fill="url(#qualGrad)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className={styles.chartCard}>
            <div className={styles.cardHeader}>
              <div>
                <div className={styles.cardTitle}>Campaign Performance</div>
                <div className={styles.cardSub}>Assessed vs. qualified per campaign</div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={trend} layout="vertical" margin={{ left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="month" type="category" tick={{ fontSize: 11 }} width={72} />
                <Tooltip />
                <Bar dataKey="assessed" name="Assessed" fill="#6366f1" radius={[0, 4, 4, 0]} />
                <Bar dataKey="qualified" name="Qualified" fill="#10b981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className={styles.quickLinks}>
        <Link to="/hr/campaigns" className={styles.quickCard}><BriefcaseIcon size={20} className={styles.quickIcon} /><div><div className={styles.quickTitle}>View Campaigns</div><div className={styles.quickSub}>Manage all hiring campaigns</div></div></Link>
        <Link to="/hr/assessments" className={styles.quickCard}><FileTextIcon size={20} className={styles.quickIcon} /><div><div className={styles.quickTitle}>Assessments</div><div className={styles.quickSub}>Build and manage tests</div></div></Link>
        <Link to="/hr/analytics" className={styles.quickCard}><BarChart3Icon size={20} className={styles.quickIcon} /><div><div className={styles.quickTitle}>Analytics</div><div className={styles.quickSub}>In-depth hiring insights</div></div></Link>
      </div>
    </div>
  );
}

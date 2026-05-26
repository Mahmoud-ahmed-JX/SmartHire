import { useState } from "react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import styles from "./HRAnalytics.module.css";

interface HROverview { totalCampaigns: number; activeCampaigns: number; totalApplicants: number; overallPassRate: number; overallCompletionRate: number; averageOverallScore: number; }
interface CampaignStat { campaignId: string; campaignTitle: string; totalApplicants: number; completionRate: number; passRate: number; averageScore: number; }
interface SectionStat  { sectionName: string; sectionType: string; averagePercentage: number; totalResponses: number; }
interface BehavioralStat { totalFlags: number; flagRate: number; highSeverityFlags: number; mediumSeverityFlags: number; lowSeverityFlags: number; }

export default function HRAnalytics() {
  const [tab, setTab] = useState<"overview"|"campaigns"|"behavioral">("overview");
  const { data: overview,     loading: lo, error: eo, refetch: ro } = useApiData<HROverview>(ENDPOINTS.HR.ANALYTICS_OVERVIEW);
  const { data: campaigns,    loading: lc, error: ec }              = useApiData<CampaignStat[]>(ENDPOINTS.HR.ANALYTICS_CAMPAIGNS);
  const { data: sections }                                           = useApiData<SectionStat[]>(ENDPOINTS.HR.ANALYTICS_SECTIONS);
  const { data: behavioral,   loading: lb, error: eb }              = useApiData<BehavioralStat>(ENDPOINTS.HR.ANALYTICS_BEHAVIORAL);

  if (lo) return <DashboardSkeleton />;
  if (eo) return <ApiError message={eo} onRetry={ro} />;

  const kpis = overview ? [
    { val: overview.totalCampaigns,                     label: "Total Campaigns"    },
    { val: overview.activeCampaigns,                    label: "Active Campaigns"   },
    { val: overview.totalApplicants.toLocaleString(),   label: "Total Applicants"   },
    { val: `${overview.overallPassRate.toFixed(1)}%`,   label: "Pass Rate"          },
    { val: `${overview.overallCompletionRate.toFixed(1)}%`, label: "Completion Rate" },
    { val: `${overview.averageOverallScore.toFixed(1)}%`,   label: "Avg Score"      },
  ] : [];

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div><h1 className={styles.pageTitle}>Analytics</h1><p className={styles.pageSubtitle}>Campaign-level insights and hiring performance</p></div>
      </div>

      <div className={styles.kpiGrid}>
        {kpis.map((k, i) => (
          <div key={i} className={styles.kpiCard}><div className={styles.kpiVal}>{k.val}</div><div className={styles.kpiLabel}>{k.label}</div></div>
        ))}
      </div>

      <div className={styles.tabNav}>
        {(["overview","campaigns","behavioral"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`${styles.tabBtn} ${tab === t ? styles.tabBtnActive : ""}`}>{t.charAt(0).toUpperCase()+t.slice(1)}</button>
        ))}
      </div>

      {tab === "overview" && sections && sections.length > 0 && (
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Section Performance</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={sections}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey="sectionName" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} domain={[0,100]} />
              <Tooltip />
              <Bar dataKey="averagePercentage" name="Avg %" fill="#3b82f6" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {tab === "campaigns" && !lc && (
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Campaign Breakdown</h2>
          {ec ? <ApiError message={ec} /> : campaigns && campaigns.length > 0 ? (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr><th className={styles.th}>Campaign</th><th className={styles.th}>Applicants</th><th className={styles.th}>Completion</th><th className={styles.th}>Pass Rate</th><th className={styles.th}>Avg Score</th></tr></thead>
                <tbody>
                  {campaigns.map(c => (
                    <tr key={c.campaignId} className={styles.tr}>
                      <td className={styles.td}>{c.campaignTitle}</td>
                      <td className={styles.td}>{c.totalApplicants}</td>
                      <td className={styles.td}>{c.completionRate.toFixed(1)}%</td>
                      <td className={styles.td}>{c.passRate.toFixed(1)}%</td>
                      <td className={styles.td}>{c.averageScore.toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p style={{padding:24,color:"var(--zinc-500)"}}>No campaign data yet.</p>}
        </div>
      )}

      {tab === "behavioral" && !lb && (
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Behavioral Analytics</h2>
          {eb ? <ApiError message={eb} /> : behavioral ? (
            <div className={styles.behavGrid}>
              {[
                { label: "Total Flags",        val: behavioral.totalFlags         },
                { label: "Flag Rate",          val: `${behavioral.flagRate.toFixed(1)}%` },
                { label: "High Severity",      val: behavioral.highSeverityFlags  },
                { label: "Medium Severity",    val: behavioral.mediumSeverityFlags},
                { label: "Low Severity",       val: behavioral.lowSeverityFlags   },
              ].map(b => <div key={b.label} className={styles.behavCard}><div className={styles.behavVal}>{b.val}</div><div className={styles.behavLabel}>{b.label}</div></div>)}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

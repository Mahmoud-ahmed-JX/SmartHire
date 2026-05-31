import { useState } from "react";
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Cell,
} from "recharts";
import { Users, TrendingUp, Target, Award, Clock, BarChart3, Filter } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import styles from "./HRAnalytics.module.css";

// ── Types ─────────────────────────────────────────────────────────────────────
interface HROverview {
  totalCampaigns: number;
  activeCampaigns: number;
  totalApplicants: number;
  overallPassRate: number;
  overallCompletionRate: number;
  averageOverallScore: number;
  averageTimeToHireDays: number | null;
}
interface CampaignStat {
  campaignId: string;
  campaignTitle: string;
  totalApplicants: number;
  totalAttempts: number;
  completionRate: number;
  passRate: number;
  averageScore: number;
  integrityFlagRate: number;
}
interface SectionStat {
  sectionName: string;
  sectionType: string;
  averagePercentage: number;
  totalResponses: number;
}
interface BehavioralStat {
  totalFlags: number;
  flagRate: number;
  highSeverityFlags: number;
  mediumSeverityFlags: number;
  lowSeverityFlags: number;
}
interface HiringFunnel {
  applied: number;
  assessmentStarted: number;
  assessmentCompleted: number;
  passed: number;
  shortlisted: number;
  hired: number;
}
interface ScoreDistItem { range: string; count: number; }
interface MonthlyTrendItem { month: string; applications: number; assessed: number; qualified: number; hired: number; }
interface ExtendedMetrics {
  averageTechnicalScore: number;
  averageSoftSkillsScore: number;
  averageTimeSpentMinutes: number | null;
  assessmentDropoffRate: number;
}

// ── Component ─────────────────────────────────────────────────────────────────
type Tab = "overview" | "sections" | "campaigns";
const TIME_FILTERS = ["1m", "3m", "6m", "1y"] as const;
type TimeFilter = (typeof TIME_FILTERS)[number];

export default function HRAnalytics() {
  const [tab, setTab]               = useState<Tab>("overview");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("6m");

  const { data: overview,   loading: lo, error: eo, refetch: ro } = useApiData<HROverview>(ENDPOINTS.HR.ANALYTICS_OVERVIEW);
  const { data: campaigns,  loading: lc, error: ec }              = useApiData<CampaignStat[]>(ENDPOINTS.HR.ANALYTICS_CAMPAIGNS);
  const { data: sections,   loading: ls }                         = useApiData<SectionStat[]>(ENDPOINTS.HR.ANALYTICS_SECTIONS);
  const { data: behavioral }                                       = useApiData<BehavioralStat>(ENDPOINTS.HR.ANALYTICS_BEHAVIORAL);
  const { data: funnel }                                           = useApiData<HiringFunnel>(ENDPOINTS.HR.ANALYTICS_FUNNEL);
  const { data: scoreDist }                                        = useApiData<ScoreDistItem[]>(ENDPOINTS.HR.ANALYTICS_SCORE_DISTRIBUTION);
  const { data: monthlyTrend }                                     = useApiData<MonthlyTrendItem[]>(ENDPOINTS.HR.ANALYTICS_MONTHLY_TREND);
  const { data: extended }                                         = useApiData<ExtendedMetrics>(ENDPOINTS.HR.ANALYTICS_EXTENDED_METRICS);

  if (lo) return <DashboardSkeleton />;
  if (eo) return <ApiError message={eo} onRetry={ro} />;

  // ── Derived display data ───────────────────────────────────────────────────
  const funnelStages = funnel ? [
    { name: "Applied",               value: funnel.applied,              fill: "#3b82f6" },
    { name: "Assessment Started",    value: funnel.assessmentStarted,    fill: "#6366f1" },
    { name: "Assessment Completed",  value: funnel.assessmentCompleted,  fill: "#8b5cf6" },
    { name: "Passed Threshold",      value: funnel.passed,               fill: "#22c55e" },
    { name: "Shortlisted",           value: funnel.shortlisted,          fill: "#f59e0b" },
    { name: "Hired",                 value: funnel.hired,                fill: "#ef4444" },
  ] : [];

  const qualityRadar = overview ? [
    { metric: "Completion",  score: Math.round(overview.overallCompletionRate)                                },
    { metric: "Pass Rate",   score: Math.round(overview.overallPassRate)                                      },
    { metric: "Avg Score",   score: Math.round(overview.averageOverallScore)                                  },
    { metric: "Integrity",   score: behavioral ? Math.round(Math.max(0, 100 - behavioral.flagRate)) : 0       },
    { metric: "Tech Score",  score: extended   ? Math.round(extended.averageTechnicalScore)          : 0      },
    { metric: "Soft Skills", score: extended   ? Math.round(extended.averageSoftSkillsScore)         : 0      },
  ] : [];

  const kpis = [
    {
      Icon: Users, bg: "var(--blue-100)", ic: "var(--blue-600)",
      val:   overview ? overview.totalApplicants.toLocaleString() : "—",
      label: "Total Applicants",
      sub:   overview ? `${overview.totalCampaigns} campaign(s)` : "—",
      green: false,
    },
    {
      Icon: TrendingUp, bg: "var(--green-100)", ic: "var(--green-600)",
      val:   overview ? `${overview.overallCompletionRate.toFixed(1)}%` : "—",
      label: "Completion Rate",
      sub:   "Assessment completion",
      green: false,
    },
    {
      Icon: Target, bg: "var(--indigo-100)", ic: "var(--indigo-600)",
      val:   overview ? `${overview.overallPassRate.toFixed(1)}%` : "—",
      label: "Pass Rate",
      sub:   "Threshold pass rate",
      green: false,
    },
    {
      Icon: Award, bg: "var(--purple-100)", ic: "var(--purple-600)",
      val:   overview ? `${overview.averageOverallScore.toFixed(1)}%` : "—",
      label: "Avg Score",
      sub:   "Overall average",
      green: false,
    },
    {
      Icon: Clock, bg: "var(--amber-100)", ic: "var(--amber-600)",
      val:   overview?.averageTimeToHireDays != null
               ? `${overview.averageTimeToHireDays.toFixed(1)}d`
               : "—",
      label: "Time to Hire",
      sub:   overview?.averageTimeToHireDays != null ? "Avg days to hire" : "No hires recorded",
      green: false,
    },
    {
      Icon: BarChart3, bg: "var(--red-100)", ic: "var(--red-600)",
      val:   behavioral ? `${behavioral.flagRate.toFixed(1)}%` : "—",
      label: "Integrity Flags",
      sub:   behavioral ? `${behavioral.totalFlags} flagged` : "—",
      green: false,
    },
  ];

  const metrics = [
    [
      { label: "Avg Completion Rate",   value: overview  ? `${overview.overallCompletionRate.toFixed(1)}%`   : "—" },
      { label: "Avg Time Spent",        value: extended?.averageTimeSpentMinutes != null ? `${extended.averageTimeSpentMinutes.toFixed(0)} min` : "—" },
      { label: "Avg Soft Skills Score", value: extended  ? `${extended.averageSoftSkillsScore.toFixed(1)}%`  : "—" },
      { label: "Threshold Pass Rate",   value: overview  ? `${overview.overallPassRate.toFixed(1)}%`         : "—" },
    ],
    [
      { label: "Avg Assessment Score",  value: overview  ? `${overview.averageOverallScore.toFixed(1)}%`     : "—" },
      { label: "Avg Technical Score",   value: extended  ? `${extended.averageTechnicalScore.toFixed(1)}%`   : "—" },
      { label: "Integrity Flag Rate",   value: behavioral? `${behavioral.flagRate.toFixed(1)}%`               : "—" },
      { label: "Assessment Drop-off",   value: extended  ? `${extended.assessmentDropoffRate.toFixed(1)}%`   : "—" },
    ],
  ];

  const TABS: { id: Tab; label: string }[] = [
    { id: "overview",  label: "Overview"            },
    { id: "sections",  label: "Section Performance" },
    { id: "campaigns", label: "Campaign Comparison" },
  ];

  return (
    <div className={styles.page}>

      {/* ── Header ───────────────────────────────────────────────────────────── */}
      <div className={styles.topBar}>
        <div>
          <h1 className={styles.pageTitle}>Hiring Analytics Dashboard</h1>
          <p className={styles.pageSubtitle}>
            Campaign-level insights — pass rates, score distributions, completion trends, and performance by section
          </p>
        </div>
        <div className={styles.headerActions}>
          <div className={styles.timeFilter}>
            {TIME_FILTERS.map(t => (
              <button key={t} type="button" onClick={() => setTimeFilter(t)}
                className={`${styles.timeBtn} ${timeFilter === t ? styles.timeBtnActive : ""}`}>
                {t}
              </button>
            ))}
          </div>
          <button type="button" className={styles.filterBtn}>
            <Filter size={16} />
            Filter
          </button>
        </div>
      </div>

      {/* ── KPI Cards ────────────────────────────────────────────────────────── */}
      <div className={styles.kpiGrid}>
        {kpis.map(({ Icon, bg, ic, val, label, sub, green }, i) => (
          <div key={i} className={styles.kpiCard}>
            <div className={styles.kpiIconWrap} style={{ background: bg }}>
              <Icon size={16} style={{ color: ic }} />
            </div>
            <div className={styles.kpiVal}>{val}</div>
            <div className={styles.kpiLabel}>{label}</div>
            <div className={`${styles.kpiSub} ${green ? styles.kpiSubGreen : styles.kpiSubGray}`}>{sub}</div>
          </div>
        ))}
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────────────────── */}
      <div className={styles.tabNav}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`${styles.tabBtn} ${tab === t.id ? styles.tabBtnActive : ""}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Overview Tab ─────────────────────────────────────────────────────── */}
      {tab === "overview" && (
        <div className={styles.tabContent}>

          {/* Row 1: Hiring Funnel + Score Distribution */}
          <div className={styles.twoColGrid}>
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Hiring Funnel</h2>
              <p className={styles.cardSubtitle}>Applied → Hired pipeline conversion</p>
              {funnelStages.length > 0 ? (
                <div className={styles.funnelList}>
                  {funnelStages.map((stage, i) => {
                    const top      = funnelStages[0].value;
                    const pct      = top > 0 ? Math.round((stage.value / top) * 100) : 0;
                    const dropRate = i > 0 && funnelStages[i - 1].value > 0
                      ? Math.round(((funnelStages[i - 1].value - stage.value) / funnelStages[i - 1].value) * 100)
                      : 0;
                    return (
                      <div key={stage.name}>
                        {i > 0 && (
                          <div className={styles.dropOff}>
                            <div className={styles.dropOffLine} />
                            <span className={styles.dropOffText}>-{dropRate}% drop-off</span>
                          </div>
                        )}
                        <div className={styles.funnelRow}>
                          <div className={styles.funnelLabel}>{stage.name}</div>
                          <div className={styles.funnelBarWrap}>
                            <div className={styles.funnelBar}
                              style={{ width: `${pct}%`, background: `${stage.fill}33`, border: `1.5px solid ${stage.fill}` }}>
                              <span className={styles.funnelBarVal} style={{ color: stage.fill }}>
                                {stage.value.toLocaleString()}
                              </span>
                            </div>
                          </div>
                          <div className={styles.funnelPct}>{pct}%</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className={styles.empty}>No funnel data yet. Data appears after candidates apply to campaigns.</p>
              )}
            </div>

            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Score Distribution</h2>
              <p className={styles.cardSubtitle}>How all assessed candidates are distributed by score range</p>
              {scoreDist && scoreDist.some(b => b.count > 0) ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={scoreDist}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                    <XAxis dataKey="range" stroke="#71717a" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" height={50} />
                    <YAxis stroke="#71717a" tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Candidates" radius={[4, 4, 0, 0]}>
                      {scoreDist.map((_, idx) => (
                        <Cell key={idx} fill={idx < 3 ? "#ef4444" : idx < 5 ? "#f59e0b" : idx < 7 ? "#3b82f6" : "#22c55e"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className={styles.empty}>No score data yet. Scores appear after candidates complete assessments.</p>
              )}
            </div>
          </div>

          {/* Row 2: Application Trend + Sources */}
          <div className={styles.threeColGrid}>
            <div className={`${styles.card} ${styles.colSpan2}`}>
              <h2 className={styles.cardTitle}>Application Trend</h2>
              <p className={styles.cardSubtitle}>12-month pipeline overview</p>
              {monthlyTrend && monthlyTrend.some(m => m.applications > 0) ? (
                <ResponsiveContainer width="100%" height={270}>
                  <LineChart data={monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                    <XAxis dataKey="month" stroke="#71717a" />
                    <YAxis stroke="#71717a" />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="applications" stroke="#3b82f6" strokeWidth={2} name="Applied"   dot={false} />
                    <Line type="monotone" dataKey="assessed"     stroke="#8b5cf6" strokeWidth={2} name="Assessed"  dot={false} />
                    <Line type="monotone" dataKey="qualified"    stroke="#10b981" strokeWidth={2} name="Qualified" dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="hired"        stroke="#f59e0b" strokeWidth={2} name="Hired"     dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className={styles.empty}>No activity in the last 12 months.</p>
              )}
            </div>
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Application Sources</h2>
              <p className={styles.empty} style={{ marginTop: 16 }}>
                Source tracking is not available. Applications are recorded without a source channel.
              </p>
            </div>
          </div>

          {/* Row 3: Quality Radar + Metrics Summary */}
          <div className={styles.threeColGrid}>
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Assessment Quality Metrics</h2>
              <p className={styles.cardSubtitle}>Overall health of your hiring campaigns</p>
              {qualityRadar.length > 0 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <RadarChart data={qualityRadar}>
                    <PolarGrid stroke="#e4e4e7" />
                    <PolarAngleAxis dataKey="metric" tick={{ fill: "#71717a", fontSize: 10 }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#71717a", fontSize: 9 }} />
                    <Radar dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} name="Score" />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <p className={styles.empty}>No data yet.</p>
              )}
            </div>
            <div className={`${styles.card} ${styles.colSpan2}`}>
              <h2 className={styles.cardTitle}>Assessment Metrics Summary</h2>
              <div className={styles.metricsGrid}>
                {metrics.map((col, ci) => (
                  <div key={ci}>
                    {col.map(m => (
                      <div key={m.label} className={styles.metricRow}>
                        <span className={styles.metricLabel}>{m.label}</span>
                        <span className={styles.metricValue}>{m.value}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Section Performance Tab ───────────────────────────────────────────── */}
      {tab === "sections" && (
        <div className={styles.tabContent}>
          {ls ? (
            <DashboardSkeleton />
          ) : sections && sections.length > 0 ? (
            <>
              <div className={styles.sectionCardGrid}>
                {sections.map(s => (
                  <div key={s.sectionName} className={styles.card}>
                    <div className={styles.sectionType}>{s.sectionType || "Section"}</div>
                    <h3 className={styles.sectionName}>{s.sectionName}</h3>
                    <div className={styles.sectionScore}>{s.averagePercentage.toFixed(1)}%</div>
                    <div className={styles.sectionScoreLabel}>Average score</div>
                    <div className={styles.progressTrack}>
                      <div className={styles.progressFill} style={{
                        width: `${Math.min(s.averagePercentage, 100)}%`,
                        background: s.averagePercentage >= 80 ? "var(--green-500)" :
                                    s.averagePercentage >= 60 ? "var(--blue-500)"  : "var(--amber-500)",
                      }} />
                    </div>
                    <div className={styles.sectionResponses}>{s.totalResponses} responses</div>
                  </div>
                ))}
              </div>
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Section Score Comparison</h2>
                <p className={styles.cardSubtitle}>Average score across all assessment sections</p>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={sections} margin={{ left: 0, right: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                    <XAxis dataKey="sectionName" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} unit="%" />
                    <Tooltip />
                    <Bar dataKey="averagePercentage" name="Avg Score %" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <div className={styles.card}>
              <p className={styles.empty}>No section data yet. Sections appear after candidates complete assessments.</p>
            </div>
          )}
        </div>
      )}

      {/* ── Campaign Comparison Tab ───────────────────────────────────────────── */}
      {tab === "campaigns" && (
        <div className={styles.tabContent}>
          {lc ? (
            <DashboardSkeleton />
          ) : ec ? (
            <ApiError message={ec} />
          ) : campaigns && campaigns.length > 0 ? (
            <>
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Campaign Performance Comparison</h2>
                <p className={styles.cardSubtitle}>Pass rate, completion rate, and average score per campaign</p>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={campaigns}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                    <XAxis dataKey="campaignTitle" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} unit="%" />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="passRate"       name="Pass Rate %"      fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="completionRate" name="Completion Rate %" fill="#22c55e" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="averageScore"   name="Avg Score %"       fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Detailed Campaign Stats</h2>
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th className={styles.th}>Campaign</th>
                        <th className={styles.th}>Applicants</th>
                        <th className={styles.th}>Attempts</th>
                        <th className={styles.th}>Completion</th>
                        <th className={styles.th}>Pass Rate</th>
                        <th className={styles.th}>Avg Score</th>
                        <th className={styles.th}>Flag Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {campaigns.map(c => (
                        <tr key={c.campaignId} className={styles.tr}>
                          <td className={styles.td}>{c.campaignTitle}</td>
                          <td className={styles.td}>{c.totalApplicants}</td>
                          <td className={styles.td}>{c.totalAttempts}</td>
                          <td className={styles.td}>{c.completionRate.toFixed(1)}%</td>
                          <td className={styles.td}>
                            <span className={`${styles.passRate} ${
                              c.passRate >= 20 ? styles.passRateGreen :
                              c.passRate >= 13 ? styles.passRateBlue  : styles.passRateAmber
                            }`}>{c.passRate.toFixed(1)}%</span>
                          </td>
                          <td className={styles.td}>
                            <div className={styles.scoreBarRow}>
                              <div className={styles.scoreBarTrack}>
                                <div className={styles.scoreBarFill} style={{ width: `${Math.min(c.averageScore, 100)}%` }} />
                              </div>
                              <span className={styles.scoreBarPct}>{c.averageScore.toFixed(0)}%</span>
                            </div>
                          </td>
                          <td className={styles.td}>{c.integrityFlagRate.toFixed(1)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className={styles.insightBox}>
                <h3 className={styles.insightTitle}>Key Insight</h3>
                <p className={styles.insightText}>
                  Review campaign pass rates and average scores to identify well-performing assessments
                  and campaigns that may need threshold adjustments.
                </p>
              </div>
            </>
          ) : (
            <div className={styles.card}>
              <p className={styles.empty}>No campaign analytics yet. Data appears after candidates complete assessments.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

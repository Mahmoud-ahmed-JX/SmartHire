import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import type { HiringCampaign } from "../../../types";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { SearchIcon, AlertTriangleIcon, CheckCircle2Icon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import styles from "./BehavioralFlags.module.css";

/**
 * BehavioralFlagSummaryDto from backend:
 *   id (attemptId), candidateId, jobApplicationId, candidateName,
 *   campaignTitle, appliedAt, overallScore, integrityScore,
 *   timeSpentMinutes, tabSwitches, focusLosses, answerChanges,
 *   resolved, flags: BehavioralFlagItemDto[]
 *
 * BehavioralFlagItemDto: id, type, severity ("high"|"medium"|"low"),
 *   value, threshold, isResolved
 */
interface BehavioralFlagItem {
  id: string;
  type: string;
  severity: "high" | "medium" | "low";
  value: string;
  threshold?: number | null;
  isResolved: boolean;
}

interface BehavioralFlagSummary {
  id: string;           // attemptId
  candidateId: string;
  jobApplicationId?: string | null;
  candidateName: string;
  campaignTitle?: string | null;
  appliedAt?: string | null;
  overallScore?: number | null;
  integrityScore?: number | null;
  timeSpentMinutes?: number | null;
  tabSwitches?: number | null;
  focusLosses?: number | null;
  answerChanges?: number | null;
  resolved: boolean;
  flags: BehavioralFlagItem[];
}

// Human-readable labels for flagType values
const FLAG_LABEL: Record<string, string> = {
  ExcessiveTabSwitching:   "Excessive Tab Switching",
  ExcessiveFocusLoss:      "Excessive Focus Loss",
  CameraViolation:         "Camera Violation",
  TabSwitch:               "Tab Switch",
  FocusLoss:               "Focus Loss",
  AnswerChanged:           "Answer Changed",
  QuestionViewed:          "Question Viewed",
  SuspiciousActivity:      "Suspicious Activity",
  TimerExpired:            "Timer Expired",
  CameraDisabled:          "Camera Disabled",
  FaceNotDetected:         "Face Not Detected",
  MultipleFacesDetected:   "Multiple Faces Detected",
};

const FLAG_ICON: Record<string, string> = {
  ExcessiveTabSwitching:   "🔀",
  ExcessiveFocusLoss:      "👁️",
  CameraViolation:         "📷",
  TabSwitch:               "🔀",
  FocusLoss:               "👁️",
  CameraDisabled:          "📷",
  FaceNotDetected:         "👤",
  MultipleFacesDetected:   "👥",
  SuspiciousActivity:      "⚠️",
  TimerExpired:            "⏱️",
  AnswerChanged:           "✏️",
  QuestionViewed:          "👀",
};

type ViewTab = "list" | "analytics";
type SeverityFilter = "all" | "high" | "medium" | "low";

export default function BehavioralFlags() {
  const { id: paramCampaignId } = useParams<{ id: string }>();
  const [campaigns, setCampaigns] = useState<HiringCampaign[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>("");

  // Load campaign list when accessed from sidebar (no :id param)
  useEffect(() => {
    if (!paramCampaignId) {
      api.get<{ items: HiringCampaign[] }>(ENDPOINTS.HR.CAMPAIGNS)
        .then(r => {
          const list = r.items ?? [];
          setCampaigns(list);
          if (list.length > 0) setSelectedCampaignId(list[0].id);
        })
        .catch(() => {});
    }
  }, [paramCampaignId]);

  const campaignId = paramCampaignId ?? selectedCampaignId;
  const endpoint = campaignId ? ENDPOINTS.HR.BEHAVIORAL_FLAGS(campaignId) : "";
  const { data: rawData, loading, error, refetch } = useApiData<{ items: BehavioralFlagSummary[] } | BehavioralFlagSummary[]>(
    endpoint, { enabled: !!campaignId }
  );

  // Handle both array and paginated response shapes
  const flags: BehavioralFlagSummary[] = Array.isArray(rawData)
    ? rawData
    : (rawData as any)?.items ?? [];

  const [view,        setView]     = useState<ViewTab>("list");
  const [search,      setSearch]   = useState("");
  const [sevFilter,   setSevFilter]= useState<SeverityFilter>("all");
  const [expanded,    setExpanded] = useState<string | null>(null);
  const [toast,       setToast]    = useState("");

  async function handleResolve(flagId: string) {
    try {
      await api.put(ENDPOINTS.HR.RESOLVE_FLAG(flagId));
      refetch();
      setToast("Flag marked as reviewed");
      setTimeout(() => setToast(""), 3000);
    } catch {}
  }

  // Filter by severity: any flag on the summary matches the severity filter
  const visible = flags
    .filter(f => sevFilter === "all" || f.flags.some(fl => fl.severity === sevFilter))
    .filter(f => f.candidateName.toLowerCase().includes(search.toLowerCase()));

  // Analytics breakdown: group by flagType
  const flagTypeCounts: Record<string, number> = {};
  for (const summary of flags) {
    for (const fl of summary.flags) {
      const label = FLAG_LABEL[fl.type] ?? fl.type;
      flagTypeCounts[label] = (flagTypeCounts[label] ?? 0) + 1;
    }
  }
  const breakdown = Object.entries(flagTypeCounts)
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count);

  const severityCounts = {
    high:   flags.reduce((n, f) => n + f.flags.filter(fl => fl.severity === "high").length, 0),
    medium: flags.reduce((n, f) => n + f.flags.filter(fl => fl.severity === "medium").length, 0),
    low:    flags.reduce((n, f) => n + f.flags.filter(fl => fl.severity === "low").length, 0),
  };

  if (loading) return <ListSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  return (
    <div className={styles.page}>
      {toast && (
        <div className={styles.toast}>
          <CheckCircle2Icon size={16} /> {toast}
        </div>
      )}

      {!paramCampaignId && campaigns.length > 0 && (
        <div style={{ marginBottom: "1rem" }}>
          <label style={{ fontSize: "var(--text-sm)", color: "var(--zinc-600)", marginRight: 8 }}>Campaign:</label>
          <select
            value={selectedCampaignId}
            onChange={e => setSelectedCampaignId(e.target.value)}
            style={{ fontSize: "var(--text-sm)", padding: "4px 8px", borderRadius: "var(--radius)", border: "1px solid var(--zinc-300)" }}
          >
            {campaigns.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>
      )}

      <div className={styles.topBar}>
        <div>
          <h1 className={styles.pageTitle}>Behavioral Analytics</h1>
          <p className={styles.pageSubtitle}>Integrity monitoring and suspicious activity detection</p>
        </div>
        <div className={styles.viewToggle}>
          <button onClick={() => setView("list")}      className={`${styles.viewBtn} ${view === "list"      ? styles.viewBtnActive : ""}`}>List View</button>
          <button onClick={() => setView("analytics")} className={`${styles.viewBtn} ${view === "analytics" ? styles.viewBtnActive : ""}`}>Analytics</button>
        </div>
      </div>

      {/* Summary chips */}
      <div className={styles.summaryChips}>
        <span className={styles.chipTotal}>
          {flags.length} flagged candidate{flags.length !== 1 ? "s" : ""}
        </span>
        {severityCounts.high > 0 && (
          <span className={styles.chipHigh}>{severityCounts.high} High</span>
        )}
        {severityCounts.medium > 0 && (
          <span className={styles.chipMedium}>{severityCounts.medium} Medium</span>
        )}
        {severityCounts.low > 0 && (
          <span className={styles.chipLow}>{severityCounts.low} Low</span>
        )}
      </div>

      {view === "list" && (
        <>
          <div className={styles.filterBar}>
            <div className={styles.searchWrap}>
              <SearchIcon size={20} className={styles.searchIcon} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search candidates..." className={styles.searchInput} />
            </div>
            <div className={styles.severityBtns}>
              {(["all","high","medium","low"] as SeverityFilter[]).map(s => (
                <button key={s} onClick={() => setSevFilter(s)}
                  className={`${styles.severityBtn} ${sevFilter === s ? styles.severityBtnActive : ""}`}>
                  {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <div className={styles.empty}>
              No behavioral flags for this campaign.
            </div>
          ) : (
            visible.map(f => (
              <div key={f.id} className={styles.flagCard}>
                <div className={styles.flagCardHeader} onClick={() => setExpanded(expanded === f.id ? null : f.id)}>
                  <div className={styles.flagLeft}>
                    <div className={styles.candidateAvatar}>{f.candidateName?.slice(0,2).toUpperCase()}</div>
                    <div>
                      <div className={styles.candidateName}>{f.candidateName}</div>
                      <div className={styles.candidateCampaign}>
                        {f.flags.length} flag{f.flags.length !== 1 ? "s" : ""} · 
                        {f.tabSwitches != null ? ` ${f.tabSwitches} tab switches` : ""}
                        {f.focusLosses != null ? ` · ${f.focusLosses} focus losses` : ""}
                      </div>
                    </div>
                  </div>
                  <div className={styles.flagRight}>
                    <div className={`${styles.integrityBadge} ${f.resolved ? styles.intClean : styles.intFlagged}`}>
                      {f.resolved ? "Resolved" : "Open"}
                    </div>
                    {f.integrityScore != null && (
                      <span className={styles.intScore} style={{
                        color: (f.integrityScore ?? 100) >= 80 ? "var(--green-600)" : (f.integrityScore ?? 100) >= 50 ? "var(--amber-600)" : "var(--red-600)"
                      }}>
                        {f.integrityScore}% integrity
                      </span>
                    )}
                  </div>
                </div>

                {expanded === f.id && (
                  <div className={styles.flagDetail}>
                    <div className={styles.detailGrid}>
                      {f.overallScore != null && (
                        <div>
                          <span className={styles.dLabel}>Assessment Score</span>
                          <span className={styles.dVal}>{f.overallScore.toFixed(1)}%</span>
                        </div>
                      )}
                      {f.timeSpentMinutes != null && (
                        <div>
                          <span className={styles.dLabel}>Time Spent</span>
                          <span className={styles.dVal}>{f.timeSpentMinutes} min</span>
                        </div>
                      )}
                      {f.tabSwitches != null && (
                        <div>
                          <span className={styles.dLabel}>Tab Switches</span>
                          <span className={f.tabSwitches > 3 ? styles.dValRed : styles.dVal}>{f.tabSwitches}</span>
                        </div>
                      )}
                      {f.focusLosses != null && (
                        <div>
                          <span className={styles.dLabel}>Focus Losses</span>
                          <span className={styles.dVal}>{f.focusLosses}</span>
                        </div>
                      )}
                    </div>

                    {/* Individual flags */}
                    {f.flags.length > 0 && (
                      <div style={{ marginTop: 12 }}>
                        <div className={styles.dLabel} style={{ marginBottom: 6 }}>Flags</div>
                        {f.flags.map(fl => (
                          <div key={fl.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                            <span>{FLAG_ICON[fl.type] ?? "⚠️"}</span>
                            <span style={{ fontSize: "var(--text-sm)", color: "var(--zinc-700)" }}>
                              {FLAG_LABEL[fl.type] ?? fl.type}: {fl.value}
                              {fl.threshold != null ? ` (limit: ${fl.threshold})` : ""}
                            </span>
                            <span className={`${styles.sevBadge} ${fl.severity === "high" ? styles.sevHigh : fl.severity === "medium" ? styles.sevMed : styles.sevLow}`} style={{ marginLeft: "auto" }}>
                              {fl.severity}
                            </span>
                            {!fl.isResolved && (
                              <button onClick={() => handleResolve(fl.id)} className={styles.resolveBtn} style={{ padding: "2px 8px", fontSize: "var(--text-xs)" }}>
                                <CheckCircle2Icon size={12} /> Resolve
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* View Applicant Profile link */}
                    {campaignId && f.jobApplicationId && (
                      <div style={{ marginTop: 12 }}>
                        <Link
                          to={`/hr/campaigns/${campaignId}/applicants/${f.jobApplicationId}?from=behavioral`}
                          className={styles.resolveBtn}
                          style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
                          onClick={e => e.stopPropagation()}
                        >
                          View Applicant Profile →
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </>
      )}

      {view === "analytics" && (
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Flag Type Breakdown</h2>
          {breakdown.length === 0 ? (
            <p className={styles.emptyAnalytics}>No flags to display.</p>
          ) : (
            <ResponsiveContainer width="100%" height={Math.max(200, breakdown.length * 50)}>
              <BarChart data={breakdown} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis type="number" stroke="#71717a" tick={{ fontSize: 11 }} allowDecimals={false} />
                <YAxis dataKey="type" type="category" width={180} stroke="#71717a" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#ef4444" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}
    </div>
  );
}

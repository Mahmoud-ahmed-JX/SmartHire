import { useState } from "react";
import { useParams } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { SearchIcon, AlertTriangleIcon, CheckCircle2Icon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import styles from "./BehavioralFlags.module.css";

/**
 * BehavioralFlagDto from backend:
 *   Id, AttemptId, CandidateProfileId, CandidateFullName,
 *   FlagType (string — written by ThresholdService e.g. "ExcessiveTabSwitching",
 *              "ExcessiveFocusLoss", "CameraViolation"),
 *   Severity (SeverityLevel enum → "Low"|"Medium"|"High"),
 *   Description (plain English string — includes the actual counts),
 *   IsResolved, CreatedAt
 *
 * FlagType values come from BehaviorEventType enum:
 *   TabSwitch, FocusLoss, AnswerChanged, QuestionViewed,
 *   SuspiciousActivity, TimerExpired, CameraDisabled,
 *   FaceNotDetected, MultipleFacesDetected
 * Plus service-level composite strings:
 *   "ExcessiveTabSwitching", "ExcessiveFocusLoss", "CameraViolation"
 */
interface BehavioralFlag {
  id: string;
  attemptId: string;
  candidateProfileId: string;
  candidateFullName: string;
  flagType: string;
  severity: "Low" | "Medium" | "High";
  description: string;   // e.g. "Candidate switched tabs 8 times. Maximum allowed: 3."
  isResolved: boolean;
  createdAt: string;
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
type SeverityFilter = "all" | "High" | "Medium" | "Low";

export default function BehavioralFlags() {
  const { id: campaignId } = useParams<{ id: string }>();
  const endpoint = campaignId ? ENDPOINTS.HR.BEHAVIORAL_FLAGS(campaignId) : "";
  const { data: rawFlags, loading, error, refetch } = useApiData<BehavioralFlag[] | { items: BehavioralFlag[] }>(
    endpoint, { enabled: !!campaignId }
  );

  // Handle both array and paginated response shapes
  const flags: BehavioralFlag[] = Array.isArray(rawFlags)
    ? rawFlags
    : (rawFlags as any)?.items ?? [];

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

  const visible = flags
    .filter(f => sevFilter === "all" || f.severity === sevFilter)
    .filter(f =>
      f.candidateFullName.toLowerCase().includes(search.toLowerCase()) ||
      (FLAG_LABEL[f.flagType] ?? f.flagType).toLowerCase().includes(search.toLowerCase())
    );

  // Analytics breakdown: group by flagType
  const flagTypeCounts = flags.reduce<Record<string, number>>((acc, f) => {
    const label = FLAG_LABEL[f.flagType] ?? f.flagType;
    acc[label] = (acc[label] ?? 0) + 1;
    return acc;
  }, {});
  const breakdown = Object.entries(flagTypeCounts)
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count);

  const severityCounts = {
    High:   flags.filter(f => f.severity === "High").length,
    Medium: flags.filter(f => f.severity === "Medium").length,
    Low:    flags.filter(f => f.severity === "Low").length,
  };

  if (loading) return <ListSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  return (
    <div className={styles.page}>
      {toast && (
        <div style={{ position:"fixed", top:80, left:"50%", transform:"translateX(-50%)", background:"var(--green-600)", color:"#fff", padding:"10px 20px", borderRadius:"var(--radius-full)", fontSize:"var(--text-sm)", zIndex:100 }}>
          <CheckCircle2Icon size={16} /> {toast}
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
      <div style={{ display:"flex", gap:"0.75rem", marginBottom:"1rem", flexWrap:"wrap" }}>
        <span style={{ padding:"0.25rem 0.75rem", borderRadius:"var(--radius-full)", background:"var(--zinc-100)", fontSize:"var(--text-sm)" }}>
          {flags.length} total flags
        </span>
        {severityCounts.High > 0 && (
          <span style={{ padding:"0.25rem 0.75rem", borderRadius:"var(--radius-full)", background:"#fee2e2", color:"#dc2626", fontSize:"var(--text-sm)" }}>
            {severityCounts.High} High
          </span>
        )}
        {severityCounts.Medium > 0 && (
          <span style={{ padding:"0.25rem 0.75rem", borderRadius:"var(--radius-full)", background:"#fef3c7", color:"#d97706", fontSize:"var(--text-sm)" }}>
            {severityCounts.Medium} Medium
          </span>
        )}
        {severityCounts.Low > 0 && (
          <span style={{ padding:"0.25rem 0.75rem", borderRadius:"var(--radius-full)", background:"#dcfce7", color:"#16a34a", fontSize:"var(--text-sm)" }}>
            {severityCounts.Low} Low
          </span>
        )}
      </div>

      {view === "list" && (
        <>
          <div className={styles.filterBar}>
            <div className={styles.searchWrap}>
              <SearchIcon size={20} className={styles.searchIcon} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search candidates or flag type..." className={styles.searchInput} />
            </div>
            <div style={{ display:"flex", gap:"0.5rem" }}>
              {(["all","High","Medium","Low"] as SeverityFilter[]).map(s => (
                <button key={s} onClick={() => setSevFilter(s)}
                  style={{ padding:"0.35rem 0.85rem", borderRadius:"var(--radius-full)", border:"1px solid var(--zinc-200)", background: sevFilter === s ? "var(--blue-600)" : "white", color: sevFilter === s ? "white" : "inherit", cursor:"pointer", fontSize:"var(--text-sm)" }}>
                  {s === "all" ? "All" : s}
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <div style={{ padding:64, textAlign:"center", color:"var(--zinc-500)" }}>
              No behavioral flags for this campaign.
            </div>
          ) : (
            visible.map(f => (
              <div key={f.id} className={styles.flagCard}>
                <div className={styles.flagCardHeader} onClick={() => setExpanded(expanded === f.id ? null : f.id)}>
                  <div className={styles.flagLeft}>
                    <div className={styles.candidateAvatar}>{f.candidateFullName?.slice(0,2).toUpperCase()}</div>
                    <div>
                      <div className={styles.candidateName}>{f.candidateFullName}</div>
                      <div className={styles.candidateCampaign}>
                        {FLAG_ICON[f.flagType] ?? "⚠️"} {FLAG_LABEL[f.flagType] ?? f.flagType}
                      </div>
                    </div>
                  </div>
                  <div className={styles.flagRight}>
                    <div className={`${styles.integrityBadge} ${f.isResolved ? styles.intClean : styles.intFlagged}`}>
                      {f.isResolved ? "Resolved" : "Open"}
                    </div>
                    <span className={`${styles.sevBadge} ${f.severity === "High" ? styles.sevHigh : f.severity === "Medium" ? styles.sevMed : styles.sevLow}`}>
                      {f.severity} Risk
                    </span>
                  </div>
                </div>

                {expanded === f.id && (
                  <div className={styles.flagDetail}>
                    {/* Description contains the actual violation detail written by backend */}
                    <p style={{ color:"var(--zinc-600)", fontSize:"var(--text-sm)", marginBottom:"0.75rem", lineHeight:1.6 }}>
                      {f.description}
                    </p>
                    <div className={styles.detailGrid}>
                      <div>
                        <span className={styles.dLabel}>Flag Type</span>
                        <span className={styles.dVal}>{FLAG_LABEL[f.flagType] ?? f.flagType}</span>
                      </div>
                      <div>
                        <span className={styles.dLabel}>Severity</span>
                        <span className={f.severity === "High" ? styles.dValRed : f.severity === "Medium" ? styles.dValAmber : styles.dVal}>{f.severity}</span>
                      </div>
                      <div>
                        <span className={styles.dLabel}>Status</span>
                        <span className={styles.dVal}>{f.isResolved ? "Resolved" : "Needs Review"}</span>
                      </div>
                      <div>
                        <span className={styles.dLabel}>Flagged At</span>
                        <span className={styles.dVal}>{new Date(f.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                    {!f.isResolved && (
                      <button onClick={() => handleResolve(f.id)} className={styles.resolveBtn}>
                        <CheckCircle2Icon size={16} /> Mark Reviewed
                      </button>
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
            <p style={{ color:"var(--zinc-500)", padding:"2rem 0" }}>No flags to display.</p>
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

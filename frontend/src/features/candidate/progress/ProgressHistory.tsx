import { Link } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import styles from "./ProgressHistory.module.css";

interface ProgressSnapshot {
  attemptId: string;
  overallScore: number;
  technicalScore: number;
  softSkillsScore: number;
  recordedAt: string;
}

export default function ProgressHistory() {
  const { data: history = [], loading, error, refetch } = useApiData<ProgressSnapshot[]>(ENDPOINTS.CANDIDATE.PROGRESS_HISTORY);

  if (loading) return <DashboardSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  if (history.length === 0) {
    return <div className={styles.page}><div className={styles.pageHeader}><h1 className={styles.pageTitle}>Progress & History</h1></div><div style={{padding:64,textAlign:"center",color:"var(--zinc-500)"}}>Take assessments to track your progress over time.</div></div>;
  }

  const chartData  = history.slice().reverse().map((h, i) => ({ date: new Date(h.recordedAt).toLocaleDateString("en", { month: "short", day: "numeric" }), score: h.overallScore }));
  const latest     = history[0];
  const earliest   = history[history.length - 1];
  const improvement= latest.overallScore - earliest.overallScore;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}><h1 className={styles.pageTitle}>Progress & History</h1><p className={styles.pageSubtitle}>Last {history.length} assessment{history.length !== 1 ? "s" : ""}</p></div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}><div className={styles.statNum}>{latest.overallScore.toFixed(0)}%</div><div className={styles.statLabel}>Latest Score</div></div>
        <div className={styles.statCard}><div className={`${styles.statNum} ${improvement >= 0 ? styles.statGreen : styles.statRed}`}>{improvement >= 0 ? "+" : ""}{improvement.toFixed(0)}%</div><div className={styles.statLabel}>Total Improvement</div></div>
        <div className={styles.statCard}><div className={styles.statNum}>{history.length}</div><div className={styles.statLabel}>Assessments Taken</div></div>
        <div className={styles.statCard}><div className={styles.statNum}>{history.filter(h => "Real" === "Practice").length}</div><div className={styles.statLabel}>Practice Sessions</div></div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Score Over Time</h2>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
            <XAxis dataKey="date" stroke="#71717a" tick={{ fontSize: 11 }} />
            <YAxis stroke="#71717a" domain={[0, 100]} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Assessment History</h2>
        <div className={styles.historyList}>
          {history.map(h => (
            <div key={h.id} className={styles.historyRow}>
              <div className={styles.historyLeft}>
                <div className={styles.historyTitle}>{"Assessment"}</div>
                <div className={styles.historyMeta}>{new Date(h.recordedAt).toLocaleDateString()} · {"Real" === "Practice" ? "Practice" : "Real Assessment"}</div>
              </div>
              <div className={styles.historyRight}>
                <span className={`${styles.historyScore} ${h.overallScore >= 85 ? styles.scoreGreen : h.overallScore >= 70 ? styles.scoreBlue : styles.scoreAmber}`}>{h.overallScore.toFixed(0)}%</span>
                {h.attemptId && <Link to={`/candidate/results/${h.attemptId}`} className={styles.viewResultBtn}>View →</Link>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

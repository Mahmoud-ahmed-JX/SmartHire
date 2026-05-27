import { useNavigate } from "react-router-dom";
import { TargetIcon, ClockIcon, PlayIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import styles from "./PracticeMode.module.css";

interface PracticeAssessment {
  id: string;
  name: string;
  description?: string;
  durationMinutes: number;
  difficulty: "Easy"|"Medium"|"Hard"|"Mixed";
  status: string;
  sections: { id: string; questions: unknown[] }[];  // AssessmentDto.Sections
}
interface PracticeHistory {
  attemptId: string;
  assessmentName: string;
  status: string;
  percentage?: number;      // nullable in backend
  startedAt: string;
  submittedAt?: string;    // nullable
}

const DIFF_STYLE = {
  Easy:   { label: "Easy",   cls: styles.diffEasy },
  Medium: { label: "Medium", cls: styles.diffMed  },
  Hard:   { label: "Hard",   cls: styles.diffHard },
  Mixed:  { label: "Mixed",  cls: styles.diffMed  },
};

export default function PracticeMode() {
  const navigate = useNavigate();
  const { data: assessments = [], loading, error, refetch } = useApiData<PracticeAssessment[]>(ENDPOINTS.CANDIDATE.PRACTICE_LIST);
  const { data: historyData }  = useApiData<{ items: PracticeHistory[]; totalCount: number }>(ENDPOINTS.CANDIDATE.PRACTICE_HISTORY);
  const history: PracticeHistory[] = historyData?.items ?? [];

  if (loading) return <ListSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  const taken = assessments.filter(a => history.some(h => h.assessmentName === a.name));
  const submitted = history.filter(h => h.status === "Submitted" || h.status === "AutoSubmitted");
  const avgScore = submitted.length ? Math.round(submitted.reduce((s, h) => s + (h.percentage ?? 0), 0) / submitted.length) : 0;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}><h1 className={styles.pageTitle}>Practice Mode</h1><p className={styles.pageSubtitle}>Improve your skills without the pressure of a real application</p></div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}><div className={styles.statNum}>{taken.length}</div><div className={styles.statLabel}>Completed</div></div>
        <div className={styles.statCard}><div className={styles.statNum}>{avgScore ? `${avgScore}%` : "—"}</div><div className={styles.statLabel}>Avg Score</div></div>
        <div className={styles.statCard}><div className={styles.statNum}>{assessments.length - taken.length}</div><div className={styles.statLabel}>Remaining</div></div>
      </div>

      <div className={styles.listCard}>
        <div className={styles.listHeader}><h2 className={styles.listTitle}>Available Practice Assessments</h2></div>
        <div className={styles.testList}>
          {assessments.length === 0 && (
            <div className={styles.emptyState}>
              <div style={{ fontSize: "2rem", marginBottom: "8px" }}>📋</div>
              <strong>No practice assessments yet</strong>
              <p style={{ marginTop: "4px", color: "var(--zinc-500)", fontSize: "var(--text-sm)" }}>
                Practice assessments are created and published by the platform admin. Check back soon!
              </p>
            </div>
          )}
          {assessments.map(a => {
            const diff = DIFF_STYLE[a.difficulty] ?? DIFF_STYLE.Medium;
            const pastAttempt = history.find(h => h.assessmentName === a.name);
            return (
              <div key={a.id} className={styles.testCard}>
                <div className={styles.testCardMain}>
                  <div className={styles.testCardLeft}>
                    <div className={styles.testTitleRow}>
                      <h3 className={styles.testTitle}>{a.name}</h3>
                      <span className={`${styles.diffBadge} ${diff.cls}`}>{diff.label}</span>
                      {pastAttempt && <span className={styles.scoreBadge}>Last: {pastAttempt.percentage}%</span>}
                    </div>
                    <div className={styles.testMeta}><ClockIcon size={14} /> {a.durationMinutes} min · {(a.sections?.reduce((n: number, s: any) => n + (s.questions?.length ?? 0), 0) ?? 0)} questions</div>
                  </div>
                  <button onClick={() => navigate(`/candidate/assessment/${a.id}?mode=practice`)} className={pastAttempt ? styles.retryBtn : styles.startBtn}>
                    <PlayIcon size={16} /> {pastAttempt ? "Retry" : "Start"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

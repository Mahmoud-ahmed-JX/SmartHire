import { Link } from "react-router-dom";
import { BookOpenIcon, TargetIcon, ClockIcon, ArrowRightIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import styles from "./Recommendations.module.css";

interface RecommendationDto {
  id: string; skillName: string; recommendationText: string;
  gapLevel: "Low"|"Medium"|"High"; currentScore: number; targetScore: number;
  priority: number; suggestedAssessmentId?: string | null; suggestedAssessmentName?: string | null;
  suggestedDurationMinutes?: number | null;
}

const PRIORITY_CLS = { High: styles.priorityHigh, Medium: styles.priorityMedium, Low: styles.priorityLow };

export default function Recommendations() {
  const { data: recommendations = [], loading, error, refetch } = useApiData<RecommendationDto[]>(ENDPOINTS.CANDIDATE.RECOMMENDATIONS);

  if (loading) return <DashboardSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  if (recommendations.length === 0) {
    return (
      <div className={styles.page}>
        <div className={styles.pageHeader}><h1 className={styles.pageTitle}>Recommendations</h1></div>
        <div style={{padding:64,textAlign:"center",color:"var(--zinc-500)"}}>
          <p style={{marginBottom:16}}>Complete assessments to receive personalized recommendations.</p>
          <Link to="/candidate/practice" style={{padding:"8px 20px",background:"var(--blue-600)",color:"#fff",borderRadius:"var(--radius)",textDecoration:"none",fontSize:"var(--text-sm)"}}>Start Practicing</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}><h1 className={styles.pageTitle}>Personalized Recommendations</h1><p className={styles.pageSubtitle}>Based on your skill gaps — High and Medium priority only</p></div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}><div className={`${styles.statIcon} ${styles.iconRed}`}><TargetIcon size={20} className={styles.iconRedInner} /></div><div className={styles.statNum}>{recommendations.filter(r => r.gapLevel === "High").length}</div><div className={styles.statLabel}>High Priority</div></div>
        <div className={styles.statCard}><div className={`${styles.statIcon} ${styles.iconAmber}`}><BookOpenIcon size={20} className={styles.iconAmberInner} /></div><div className={styles.statNum}>{recommendations.filter(r => r.gapLevel === "Medium").length}</div><div className={styles.statLabel}>Medium Priority</div></div>
        <div className={styles.statCard}><div className={`${styles.statIcon} ${styles.iconBlue}`}><ClockIcon size={20} className={styles.iconBlueInner} /></div><div className={styles.statNum}>{recommendations.filter(r => r.suggestedAssessmentId).length}</div><div className={styles.statLabel}>With Practice Tests</div></div>
      </div>

      <div className={styles.recList}>
        {recommendations.map(rec => (
          <div key={rec.id} className={styles.recCard}>
            <div className={styles.recCardHeader}>
              <div><div className={styles.recTitleRow}><h3 className={styles.recTitle}>{rec.skillName}</h3><span className={`${styles.priorityBadge} ${PRIORITY_CLS[rec.gapLevel] ?? ""}`}>{rec.gapLevel} priority</span></div><p className={styles.recDesc}>{rec.recommendationText}</p></div>
              <div className={styles.recScores}><div className={styles.recScore}><span className={styles.recScoreVal}>{rec.currentScore}%</span><span className={styles.recScoreLabel}>Current</span></div><div className={styles.recScore}><span className={`${styles.recScoreVal} ${styles.recScoreTarget}`}>{rec.targetScore}%</span><span className={styles.recScoreLabel}>Target</span></div></div>
            </div>
            {rec.suggestedAssessmentId && (
              <div className={styles.practiceCard}>
                <div className={styles.practiceCardLeft}>
                  <div className={styles.practiceTitle}>{rec.suggestedAssessmentName}</div>
                  {rec.suggestedDurationMinutes && <div className={styles.practiceMeta}><ClockIcon size={13} /> {rec.suggestedDurationMinutes} min practice assessment</div>}
                </div>
                <Link to={`/candidate/assessment/${rec.suggestedAssessmentId}?mode=practice`} className={styles.startBtn}>Start Practice <ArrowRightIcon size={14} /></Link>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

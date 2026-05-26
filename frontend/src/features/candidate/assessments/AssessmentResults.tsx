import { useParams } from "react-router-dom";
import { Link } from "react-router-dom";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from "recharts";
import { CheckCircle2Icon, TrendingUpIcon, TargetIcon, BookOpenIcon, ArrowRightIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import styles from "./AssessmentResults.module.css";

interface AttemptResult {
  attemptId: string;
  overallScore: number;
  technicalScore: number;
  softSkillsScore: number;
  percentage: number;
  passedThreshold: boolean;      // backend: PassedThreshold (not passed)
  integrityStatus: string;
  recommendationStatus: string;
  sectionResults: {
    sectionName: string;
    type: string;          // SectionType enum as string
    score: number;
    maxScore: number;
    percentage: number;
  }[];
}

export default function AssessmentResults() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const { data, loading, error, refetch } = useApiData<AttemptResult>(ENDPOINTS.CANDIDATE.ATTEMPT_RESULT(attemptId ?? ""), { enabled: !!attemptId });

  if (loading) return <DashboardSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;
  if (!data)   return null;

  const radarData = data.sectionResults.map(s => ({ skill: s.sectionName.split(" ")[0], score: s.percentage }));

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.heroIcon}><CheckCircle2Icon size={40} className={styles.heroIconInner} /></div>
        <h1 className={styles.heroTitle}>Assessment Complete!</h1>
        <p className={styles.heroSub}>{"Assessment Result"}</p>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}><div className={styles.statBig}>{data.overallScore.toFixed(1)}%</div><div className={styles.statLabel}>Overall Score</div><span className={`${styles.passBadge} ${data.passedThreshold ? styles.passGreen : styles.passRed}`}>{data.passedThreshold ? "Passed" : "Did not pass"}</span></div>
        <div className={styles.statCard}><div className={styles.statBig}>{data.technicalScore.toFixed(1)}%</div><div className={styles.statLabel}>Technical Score</div></div>
        <div className={styles.statCard}><div className={styles.statBig}>{data.softSkillsScore.toFixed(1)}%</div><div className={styles.statLabel}>Soft Skills</div></div>
        <div className={styles.statCard}><div className={styles.statBig}>{data.integrityStatus}</div><div className={styles.statLabel}>Integrity Status</div></div>
      </div>

      <div className={styles.midGrid}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Section Breakdown</h2>
          <div className={styles.sectionList}>
            {data.sectionResults.map(s => (
              <div key={s.sectionName} className={styles.sectionRow}>
                <div className={styles.sectionRowTop}><span className={styles.sectionName}>{s.sectionName}</span><span className={styles.sectionPct}>{s.percentage.toFixed(1)}%</span></div>
                <div className={styles.sectionBar}><div className={`${styles.sectionBarFill} ${s.percentage >= 85 ? styles.barGreen : s.percentage >= 70 ? styles.barBlue : styles.barAmber}`} style={{ width: `${s.percentage}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
        {radarData.length > 0 && (
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Skills Profile</h2>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e4e4e7" />
                <PolarAngleAxis dataKey="skill" tick={{ fill: "#71717a", fontSize: 11 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#71717a", fontSize: 10 }} />
                <Radar dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className={styles.nextSteps}>
        <h2 className={styles.nextStepsTitle}>Next Steps</h2>
        <div className={styles.nextStepsGrid}>
          <Link to="/candidate/skill-gaps"      className={styles.nextStepCard}><BookOpenIcon size={24} className={styles.nextStepIcon} /><div className={styles.nextStepTitle}>View Skill Gaps</div></Link>
          <Link to="/candidate/recommendations" className={styles.nextStepCard}><TargetIcon size={24} className={styles.nextStepIcon} /><div className={styles.nextStepTitle}>Get Recommendations</div></Link>
          <Link to="/candidate/practice"        className={styles.nextStepCard}><TrendingUpIcon size={24} className={styles.nextStepIcon} /><div className={styles.nextStepTitle}>Practice More</div></Link>
        </div>
      </div>

      <div className={styles.footerBtns}>
        <Link to="/candidate" className={styles.outlineBtn}>Back to Dashboard</Link>
        <Link to="/candidate/jobs" className={styles.primaryBtn}>Browse Jobs <ArrowRightIcon size={16} /></Link>
      </div>
    </div>
  );
}

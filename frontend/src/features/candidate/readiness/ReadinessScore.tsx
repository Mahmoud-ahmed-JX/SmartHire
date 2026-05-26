import { Link } from "react-router-dom";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";
import { BookOpenIcon, TrendingUpIcon, TargetIcon, ArrowRightIcon, CheckCircle2Icon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import styles from "./ReadinessScore.module.css";

interface ReadinessDto {
  overallReadinessPercentage: number;
  technicalReadiness: number;
  softSkillsReadiness: number;
  consistencyScore?: number;
  completionScore?: number;
  lastCalculatedAt: string;
  targetRole?: string;
}

function ReadinessGauge({ score }: { score: number }) {
  const r = 70, circ = 2 * Math.PI * r, arc = circ * 0.75, fill = (score / 100) * arc;
  const color = score >= 80 ? "#22c55e" : score >= 60 ? "#3b82f6" : "#f59e0b";
  return (
    <svg viewBox="0 0 200 200" className={styles.gaugeSvg}>
      <circle cx="100" cy="100" r={r} fill="none" stroke="#e4e4e7" strokeWidth="14" strokeLinecap="round" strokeDasharray={`${arc} ${circ - arc}`} transform="rotate(135 100 100)" />
      <circle cx="100" cy="100" r={r} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" strokeDasharray={`${fill} ${circ}`} transform="rotate(135 100 100)" />
      <text x="100" y="96" textAnchor="middle" fill="#18181b" fontSize="28" fontWeight="600">{score.toFixed(0)}%</text>
      <text x="100" y="118" textAnchor="middle" fill="#71717a" fontSize="12">Readiness</text>
    </svg>
  );
}

export default function ReadinessScore() {
  const { data, loading, error, refetch } = useApiData<ReadinessDto>(ENDPOINTS.CANDIDATE.READINESS_SCORE);

  if (loading) return <DashboardSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  // Null means no attempts yet — handle gracefully
  if (!data) {
    return (
      <div className={styles.page}>
        <div className={styles.pageHeader}><h1 className={styles.pageTitle}>Readiness Score</h1></div>
        <div style={{ padding: 64, textAlign: "center" }}>
          <p style={{ color: "var(--zinc-600)", marginBottom: 16 }}>Complete your first assessment to see your readiness score.</p>
          <Link to="/candidate/practice" className={styles.practiceLink}><BookOpenIcon size={16} /> Start Practice Assessment</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}><h1 className={styles.pageTitle}>Readiness Score</h1><p className={styles.pageSubtitle}>Last updated: {new Date(data.lastCalculatedAt).toLocaleDateString()}</p></div>

      <div className={styles.heroGrid}>
        <div className={styles.gaugeCard}>
          <ReadinessGauge score={data.overallReadinessPercentage} />
          <div className={styles.gaugeStats}>
            <div className={styles.gaugeStat}><div className={styles.gaugeStatNum}>{data.technicalReadiness.toFixed(0)}%</div><div className={styles.gaugeStatLabel}>Technical</div></div>
            <div className={styles.gaugeStat}><div className={styles.gaugeStatNum}>{data.softSkillsReadiness.toFixed(0)}%</div><div className={styles.gaugeStatLabel}>Soft Skills</div></div>
          </div>
        </div>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Suggested Next Steps</h2>
          <div className={styles.nextStepsList}>
            <Link to="/candidate/skill-gaps"      className={styles.practiceLink}><TargetIcon size={16} /> Review Skill Gaps <ArrowRightIcon size={14} /></Link>
            <Link to="/candidate/recommendations" className={styles.practiceLink}><TrendingUpIcon size={16} /> Get Recommendations <ArrowRightIcon size={14} /></Link>
            <Link to="/candidate/practice"        className={styles.practiceLink}><BookOpenIcon size={16} /> Start Practice <ArrowRightIcon size={14} /></Link>
          </div>
        </div>
      </div>

      <div className={styles.footerBtns}>
        <Link to="/candidate/skill-gaps"      className={styles.outlineBtn}>View Skill Gaps</Link>
        <Link to="/candidate/recommendations" className={styles.primaryBtn}>Get Recommendations <ArrowRightIcon size={16} /></Link>
      </div>
    </div>
  );
}

import { useParams, useSearchParams, Link } from "react-router-dom";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { ArrowLeftIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import styles from "./CandidateComparison.module.css";

interface ComparedCandidate {
  candidateProfileId: string;
  candidateFullName: string;
  candidateEmail: string;
  jobApplicationId: string;
  applicationStatus: string;
  finalRank: number;
  finalScore: number;
  overallScore: number;
  technicalScore: number;
  softSkillsScore: number;
  skillMatchScore: number;
  behavioralRiskScore: number;
  recommendationStatus: string;
  integrityStatus: string;
  generatedAt: string;
}

const COLORS = ["#3b82f6","#8b5cf6","#06b6d4","#10b981","#f59e0b"];

export default function CandidateComparison() {
  const { id }        = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const candidateIds  = searchParams.get("candidateIds") ?? "";

  const endpoint = id && candidateIds
    ? `${ENDPOINTS.HR.COMPARE(id)}?${candidateIds.split(",").map(cId => `candidateIds=${encodeURIComponent(cId.trim())}`).join("&")}`
    : "";

  const { data: candidates = [], loading, error, refetch } = useApiData<ComparedCandidate[]>(endpoint, { enabled: !!(id && candidateIds) });

  if (loading) return <DashboardSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  if (!candidateIds) {
    return (
      <div className={styles.page}>
        <Link to={`/hr/campaigns/${id}/ranked-shortlist`} className={styles.backLink}><ArrowLeftIcon size={16} /> Back to Shortlist</Link>
        <div style={{ padding: 64, textAlign: "center", color: "var(--zinc-500)" }}>Select candidates from the ranked shortlist to compare.</div>
      </div>
    );
  }

  const radarData = candidates.length > 0
    ? [
        { skill: "Overall",     ...Object.fromEntries(candidates.map(c => [c.candidateFullName, c.overallScore])) },
        { skill: "Technical",   ...Object.fromEntries(candidates.map(c => [c.candidateFullName, c.technicalScore])) },
        { skill: "Soft Skills", ...Object.fromEntries(candidates.map(c => [c.candidateFullName, c.softSkillsScore])) },
        { skill: "Skill Match", ...Object.fromEntries(candidates.map(c => [c.candidateFullName, c.skillMatchScore])) },
      ]
    : [];

  const metrics = ["overallScore","technicalScore","softSkillsScore","skillMatchScore"] as const;
  const metricLabel: Record<string, string> = { overallScore: "Overall", technicalScore: "Technical", softSkillsScore: "Soft Skills", skillMatchScore: "Skill Match" };

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link to={`/hr/campaigns/${id}/ranked-shortlist`} className={styles.backLink}><ArrowLeftIcon size={16} /> Back to Shortlist</Link>
        <div><h1 className={styles.pageTitle}>Candidate Comparison</h1><p className={styles.pageSubtitle}>Side-by-side analysis of {candidates.length} candidates</p></div>
      </div>

      {/* Score cards */}
      <div className={styles.cardsRow}>
        {candidates.map((c, i) => (
          <div key={c.candidateProfileId} className={styles.candidateCard} style={{ borderTopColor: COLORS[i % COLORS.length] }}>
            <div className={styles.cardAvatar} style={{ background: COLORS[i % COLORS.length] }}>{c.candidateFullName.slice(0,2).toUpperCase()}</div>
            <h3 className={styles.cardName}>{c.candidateFullName}</h3>
            <div className={styles.cardScores}>
              {metrics.map(m => (
                <div key={m} className={styles.scoreRow}>
                  <span className={styles.scoreLabel}>{metricLabel[m]}</span>
                  <div className={styles.scoreBarWrap}><div className={styles.scoreBar} style={{ width: `${c[m]}%`, background: COLORS[i % COLORS.length] }} /></div>
                  <span className={styles.scorePct}>{c[m].toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Radar */}
      {radarData.length > 0 && (
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Skills Comparison</h2>
          <ResponsiveContainer width="100%" height={320}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e4e4e7" />
              <PolarAngleAxis dataKey="skill" tick={{ fill: "#71717a", fontSize: 11 }} />
              <PolarRadiusAxis angle={90} domain={[0,100]} tick={{ fill: "#71717a", fontSize: 10 }} />
              {candidates.map((c, i) => <Radar key={c.candidateProfileId} name={c.candidateFullName} dataKey={c.candidateFullName} stroke={COLORS[i % COLORS.length]} fill={COLORS[i % COLORS.length]} fillOpacity={0.15} />)}
              <Legend /><Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

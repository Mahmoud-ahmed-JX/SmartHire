/**
 * ApplicantProfile — HR view of a single applicant.
 *
 * Backend has NO dedicated GET /hr/campaigns/:id/applicants/:applicationId endpoint.
 *
 * Strategy: combine data from two existing endpoints:
 *   1. GET /hr/campaigns/:id/applicants?page=1&size=100
 *      → ApplicantDto { applicationId, candidateProfileId, fullName, email,
 *                        status, submittedAt, overallScore?, finalRank? }
 *
 *   2. GET /hr/campaigns/:id/ranked-shortlist
 *      → RankingResultDto { finalRank, candidateFullName, candidateEmail,
 *                           finalScore, overallScore, technicalScore, softSkillsScore,
 *                           skillMatchScore, behavioralRiskScore,
 *                           recommendationStatus, integrityStatus }
 *
 * We join them on candidateFullName + email to build the richest possible view
 * without adding a new backend endpoint.
 */
import { Link, useParams } from "react-router-dom";
import { ArrowLeftIcon, MailIcon, CheckCircle2Icon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import styles from "./ApplicantProfile.module.css";

interface ApplicantDto {
  applicationId: string;
  candidateProfileId: string;
  fullName: string;
  email: string;
  status: string;
  submittedAt: string;
  overallScore?: number;
  finalRank?: number;
}

interface RankingResultDto {
  finalRank: number;
  candidateFullName: string;
  candidateEmail: string;
  finalScore: number;
  overallScore: number;
  technicalScore: number;
  softSkillsScore: number;
  skillMatchScore: number;
  behavioralRiskScore: number;
  recommendationStatus: string;  // "StrongFit"|"GoodFit"|"ReviewNeeded"|"NotRecommended"
  integrityStatus: string;       // "Clean"|"Warning"|"Flagged"|"Disqualified"
}

const RECOMMENDATION_STYLE: Record<string, { label: string; color: string }> = {
  StrongFit:      { label: "Strong Fit ✓",       color: "#22c55e" },
  GoodFit:        { label: "Good Fit",            color: "#3b82f6" },
  ReviewNeeded:   { label: "Review Needed",       color: "#f59e0b" },
  NotRecommended: { label: "Not Recommended",     color: "#ef4444" },
};

const INTEGRITY_STYLE: Record<string, { label: string; color: string }> = {
  Clean:        { label: "Clean ✓",       color: "#22c55e" },
  Warning:      { label: "Warning",       color: "#f59e0b" },
  Flagged:      { label: "Flagged",       color: "#ef4444" },
  Disqualified: { label: "Disqualified",  color: "#7f1d1d" },
};

function ScoreBar({ value, label, color = "#3b82f6" }: { value: number; label: string; color?: string }) {
  return (
    <div style={{ marginBottom: "0.75rem" }}>
      <div style={{ display:"flex", justifyContent:"space-between", fontSize:"var(--text-sm)", marginBottom:"0.25rem" }}>
        <span style={{ color:"var(--zinc-600)" }}>{label}</span>
        <span style={{ fontWeight:600 }}>{value.toFixed(1)}%</span>
      </div>
      <div style={{ height:8, borderRadius:4, background:"var(--zinc-100)", overflow:"hidden" }}>
        <div style={{ height:"100%", width:`${Math.min(value,100)}%`, borderRadius:4, background:color, transition:"width 0.5s ease" }} />
      </div>
    </div>
  );
}

export default function ApplicantProfile() {
  const { id: campaignId, applicantId } = useParams<{ id: string; applicantId: string }>();

  // Source 1: applicants list (basic info + status)
  const { data: listData, loading: l1, error: e1, refetch } = useApiData<{ items: ApplicantDto[] }>(
    campaignId ? `${ENDPOINTS.HR.APPLICANTS(campaignId)}?page=1&size=100` : "",
    { enabled: !!campaignId }
  );

  // Source 2: ranked shortlist (rich score data)
  const { data: shortlist = [], loading: l2 } = useApiData<RankingResultDto[]>(
    campaignId ? ENDPOINTS.HR.RANKED_SHORTLIST(campaignId) : "",
    { enabled: !!campaignId }
  );

  const loading = l1 || l2;
  const error   = e1;

  if (loading) return <DashboardSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  // Find the applicant from the list
  const applicant = (listData?.items ?? []).find(a => a.applicationId === applicantId);

  if (!applicant) {
    return (
      <div className={styles.page}>
        <div className={styles.topBar}>
          <Link to={`/hr/campaigns/${campaignId}/applicants`} className={styles.backLink}>
            <ArrowLeftIcon size={16} /> Back to Applicants
          </Link>
        </div>
        <div style={{ padding:"4rem", textAlign:"center", color:"var(--zinc-500)" }}>
          Applicant not found in this campaign.
        </div>
      </div>
    );
  }

  // Enrich with ranking data (match by email)
  const ranking = shortlist.find(r =>
    r.candidateEmail?.toLowerCase() === applicant.email?.toLowerCase() ||
    r.candidateFullName?.toLowerCase() === applicant.fullName?.toLowerCase()
  );

  const overallScore    = ranking?.overallScore    ?? applicant.overallScore ?? null;
  const technicalScore  = ranking?.technicalScore  ?? null;
  const softSkillsScore = ranking?.softSkillsScore ?? null;
  const skillMatchScore = ranking?.skillMatchScore ?? null;
  const finalScore      = ranking?.finalScore      ?? null;
  const recommendation  = ranking ? (RECOMMENDATION_STYLE[ranking.recommendationStatus] ?? { label: ranking.recommendationStatus, color: "#71717a" }) : null;
  const integrity       = ranking ? (INTEGRITY_STYLE[ranking.integrityStatus] ?? { label: ranking.integrityStatus, color: "#71717a" }) : null;
  const finalRank       = ranking?.finalRank ?? applicant.finalRank ?? null;

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link to={`/hr/campaigns/${campaignId}/applicants`} className={styles.backLink}>
          <ArrowLeftIcon size={16} /> Back to Applicants
        </Link>
        <div className={styles.topBarMain}>
          <div>
            <h1 className={styles.pageTitle}>{applicant.fullName}</h1>
            <p className={styles.pageSubtitle}>{applicant.email}</p>
          </div>
          <div className={styles.actions}>
            <a href={`mailto:${applicant.email}`} className={styles.emailBtn}>
              <MailIcon size={16} /> Contact
            </a>
          </div>
        </div>
      </div>

      <div className={styles.grid}>
        {/* Sidebar */}
        <div className={styles.sidebar}>
          <div className={styles.card}>
            <div className={styles.avatarCircle}>{applicant.fullName.slice(0,2).toUpperCase()}</div>
            <h2 className={styles.candidateName}>{applicant.fullName}</h2>
            <div className={styles.metaItems}>
              <div className={styles.metaItem}><MailIcon size={14} /><span>{applicant.email}</span></div>
            </div>

            {/* Application status */}
            <div className={`${styles.statusBadge} ${
              applicant.status === "Qualified"   ? styles.statusGreen  :
              applicant.status === "Shortlisted" ? styles.statusGreen  :
              applicant.status === "Rejected"    ? styles.statusRed    :
              styles.statusAmber
            }`}>{applicant.status}</div>

            {/* Recommendation from ranking */}
            {recommendation && (
              <div style={{ marginTop:"0.5rem", padding:"0.35rem 0.75rem", borderRadius:"var(--radius-full)", background:`${recommendation.color}1a`, color:recommendation.color, fontSize:"var(--text-sm)", fontWeight:600, textAlign:"center" }}>
                {recommendation.label}
              </div>
            )}
          </div>

          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Summary</h3>
            <div className={styles.scoreList}>
              {finalRank != null && (
                <div className={styles.scoreRow}>
                  <span className={styles.scoreLabel}>Campaign Rank</span>
                  <span className={styles.scoreVal} style={{ fontWeight:700, color:"var(--blue-600)" }}>#{finalRank}</span>
                </div>
              )}
              {finalScore != null && (
                <div className={styles.scoreRow}>
                  <span className={styles.scoreLabel}>Final Score</span>
                  <span className={styles.scoreVal}>{finalScore.toFixed(1)}%</span>
                </div>
              )}
              <div className={styles.scoreRow}>
                <span className={styles.scoreLabel}>Applied</span>
                <span className={styles.scoreVal}>{new Date(applicant.submittedAt).toLocaleDateString()}</span>
              </div>
              {integrity && (
                <div className={styles.scoreRow}>
                  <span className={styles.scoreLabel}>Integrity</span>
                  <span className={styles.scoreVal} style={{ color: integrity.color, fontWeight:600 }}>{integrity.label}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main col */}
        <div className={styles.mainCol}>
          {/* Score breakdown — only shown if ranking data available */}
          {ranking ? (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Assessment Scores</h2>
              {overallScore    != null && <ScoreBar label="Overall Score"    value={overallScore}    color="#3b82f6" />}
              {technicalScore  != null && <ScoreBar label="Technical Score"  value={technicalScore}  color="#8b5cf6" />}
              {softSkillsScore != null && <ScoreBar label="Soft Skills Score" value={softSkillsScore} color="#06b6d4" />}
              {skillMatchScore != null && <ScoreBar label="Skill Match"       value={skillMatchScore} color="#22c55e" />}
              {ranking.behavioralRiskScore > 0 && (
                <div style={{ marginTop:"0.5rem", padding:"0.5rem 0.75rem", borderRadius:"var(--radius-md)", background:"#fef3c7", color:"#92400e", fontSize:"var(--text-sm)" }}>
                  ⚠️ Behavioral risk penalty: -{ranking.behavioralRiskScore.toFixed(1)} pts
                </div>
              )}
            </div>
          ) : (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Assessment Scores</h2>
              {overallScore != null ? (
                <ScoreBar label="Overall Score" value={overallScore} />
              ) : (
                <p style={{ color:"var(--zinc-500)", fontSize:"var(--text-sm)" }}>
                  Assessment not completed or ranking not yet generated.
                  Run <strong>Generate Ranking</strong> from the Ranked Shortlist page to populate scores.
                </p>
              )}
            </div>
          )}

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Application Details</h2>
            <div className={styles.scoreList}>
              <div className={styles.scoreRow}>
                <span className={styles.scoreLabel}>Application ID</span>
                <span className={styles.scoreVal} style={{ fontFamily:"monospace", fontSize:"0.75rem" }}>{applicant.applicationId}</span>
              </div>
              <div className={styles.scoreRow}>
                <span className={styles.scoreLabel}>Candidate Profile ID</span>
                <span className={styles.scoreVal} style={{ fontFamily:"monospace", fontSize:"0.75rem" }}>{applicant.candidateProfileId}</span>
              </div>
              <div className={styles.scoreRow}>
                <span className={styles.scoreLabel}>Status</span>
                <span className={styles.scoreVal}>{applicant.status}</span>
              </div>
              <div className={styles.scoreRow}>
                <span className={styles.scoreLabel}>Submitted At</span>
                <span className={styles.scoreVal}>{new Date(applicant.submittedAt).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

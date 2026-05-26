import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeftIcon, TrendingUpIcon, UsersIcon, TargetIcon, CheckCircle2Icon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import styles from "./RankedShortlist.module.css";

interface RankedCandidate {
  finalRank: number;
  candidateFullName: string;
  candidateEmail: string;
  candidateProfileId: string;
  jobApplicationId: string;
  applicationStatus: string;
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

const STATUS_CLR: Record<string, string> = {
  "StrongFit":      "#22c55e",
  "GoodFit":        "#3b82f6",
  "ReviewNeeded":   "#f59e0b",
  "NotRecommended": "#ef4444",
};
const STATUS_LBL: Record<string, string> = {
  "StrongFit":      "Strong Fit",
  "GoodFit":        "Good Fit",
  "ReviewNeeded":   "Review Needed",
  "NotRecommended": "Not Recommended",
};
const MEDAL = ["🥇","🥈","🥉"];

export default function RankedShortlist() {
  const { id } = useParams<{ id: string }>();
  const { data: shortlist = [], loading, error, refetch } = useApiData<RankedCandidate[]>(
    ENDPOINTS.HR.RANKED_SHORTLIST(id ?? ""), { enabled: !!id }
  );
  const [generating, setGenerating] = useState(false);
  const [genMsg,     setGenMsg]     = useState("");

  async function handleGenerate() {
    if (!id) return;
    setGenerating(true); setGenMsg("");
    try { await api.post(ENDPOINTS.HR.GENERATE_RANKING(id)); refetch(); setGenMsg("Ranking updated"); setTimeout(() => setGenMsg(""), 3000); }
    catch (e: any) { setGenMsg(e.message); }
    finally { setGenerating(false); }
  }

  if (loading) return <ListSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link to={`/hr/campaigns/${id}`} className={styles.backLink}><ArrowLeftIcon size={16} /> Back to Campaign</Link>
        <div className={styles.topBarMain}>
          <div><h1 className={styles.pageTitle}>Ranked Shortlist</h1><p className={styles.pageSubtitle}>Candidates ranked by composite score (Overall 50% · Technical 25% · Soft Skills 15% · Skill Match 10%)</p></div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {genMsg && <span style={{ fontSize: "var(--text-sm)", color: "var(--zinc-600)" }}>{genMsg}</span>}
            <button onClick={handleGenerate} disabled={generating} className={styles.generateBtn}>
              <TrendingUpIcon size={16} /> {generating ? "Generating…" : "Re-generate Ranking"}
            </button>
          </div>
        </div>
      </div>

      {shortlist.length === 0 ? (
        <div style={{ padding: 64, textAlign: "center", color: "var(--zinc-500)" }}>
          No ranked results yet. Click "Re-generate Ranking" to score all submitted assessments.
        </div>
      ) : (
        <div className={styles.listCard}>
          {/* Header */}
          <div className={styles.listHeader}>
            <div className={styles.th} style={{ width: 60 }}>Rank</div>
            <div className={styles.th} style={{ flex: 1 }}>Candidate</div>
            <div className={styles.th}>Final Score</div>
            <div className={styles.th}>Overall</div>
            <div className={styles.th}>Technical</div>
            <div className={styles.th}>Soft Skills</div>
            <div className={styles.th}>Recommendation</div>
          </div>

          {shortlist.map(c => (
            <div key={c.candidateEmail} className={`${styles.row} ${c.finalRank <= 3 ? styles.rowTop : ""}`}>
              <div className={styles.rankCell}>
                <span className={styles.medal}>{MEDAL[c.finalRank - 1] ?? `#${c.finalRank}`}</span>
              </div>
              <div className={styles.candidateCell}>
                <div className={styles.candidateAvatar}>{c.candidateFullName.slice(0,2).toUpperCase()}</div>
                <div>
                  <div className={styles.candidateName}>{c.candidateFullName}</div>
                  <div className={styles.candidateEmail}>{c.candidateEmail}</div>
                </div>
              </div>
              <div className={styles.scoreCell} style={{ color: "#18181b", fontWeight: 500 }}>{c.finalScore.toFixed(1)}%</div>
              <div className={styles.scoreCell}>{c.overallScore.toFixed(1)}%</div>
              <div className={styles.scoreCell}>{c.technicalScore.toFixed(1)}%</div>
              <div className={styles.scoreCell}>{c.softSkillsScore.toFixed(1)}%</div>
              <div className={styles.recCell}>
                <span className={styles.recBadge} style={{ color: STATUS_CLR[c.recommendationStatus] ?? "#3b82f6", background: `${STATUS_CLR[c.recommendationStatus] ?? "#3b82f6"}18` }}>
                  {STATUS_LBL[c.recommendationStatus] ?? c.recommendationStatus}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {shortlist.length > 0 && (
        <div className={styles.footer}>
          <Link to={`/hr/campaigns/${id}/compare?candidateIds=${shortlist.slice(0,3).map(c => c.candidateProfileId).join(",")}`} className={styles.compareBtn}>
            <UsersIcon size={16} /> Compare Top 3
          </Link>
        </div>
      )}
    </div>
  );
}

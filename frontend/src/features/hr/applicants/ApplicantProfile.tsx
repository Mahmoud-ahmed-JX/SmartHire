/**
 * ApplicantProfile — HR view of a single applicant.
 *
 * Uses GET /hr/campaigns/:id/applicants/:aId (ENDPOINTS.HR.APPLICANT)
 * which returns the rich ApplicantProfileDto with scores, section breakdown,
 * skills, behavioral stats, education, experience, and documents.
 *
 * Previous version incorrectly tried to scan the applicants list and match
 * by "applicationId" — but the backend field is "id", causing "Applicant not found".
 */
import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeftIcon, MailIcon, MapPinIcon, PhoneIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { api } from "../../../services/api";
import { ApiError } from "../../../components/ApiStates";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import styles from "./ApplicantProfile.module.css";

// ── Types matching ApplicantProfileDto from backend ───────────────────────────

interface CandidateSkillDto  { id: string; skillName: string; level?: string | null; }
interface ExperienceDto      { title: string; company: string; period: string; }
interface EducationDto       { degree: string; institution: string; period: string; }
interface DocumentDto        { id: string; originalFileName: string; downloadUrl: string; }
interface SectionResultDto   { sectionName: string; score: number; maxScore: number; percentage: number; }
interface BehavioralStatsDto {
  timeSpentMinutes?: number | null;
  answerChanges?: number | null;
  tabSwitches?: number | null;
  focusLosses?: number | null;
  integrityStatus?: string | null;
}

interface ApplicantProfileDto {
  id: string;
  candidateId: string;
  candidateName: string;
  email: string;
  phone?: string | null;
  location?: string | null;
  appliedAt: string;
  status: string;
  overallScore?: number | null;
  technicalScore?: number | null;
  softSkillsScore?: number | null;
  professionalSummary?: string | null;
  skills: CandidateSkillDto[];
  experiences: ExperienceDto[];
  educations: EducationDto[];
  documents: DocumentDto[];
  sectionResults: SectionResultDto[];
  behavioralStats?: BehavioralStatsDto | null;
}

// ── Status-action definitions ─────────────────────────────────────────────────

type StatusAction = { label: string; status: string; style: string };

const STATUS_ACTIONS: Record<string, StatusAction[]> = {
  Submitted:           [{ label: "Qualify",   status: "Qualified",  style: "Green" }, { label: "Reject", status: "Rejected", style: "Red" }],
  AssessmentPending:   [{ label: "Qualify",   status: "Qualified",  style: "Green" }, { label: "Reject", status: "Rejected", style: "Red" }],
  AssessmentCompleted: [{ label: "Qualify",   status: "Qualified",  style: "Green" }, { label: "Shortlist", status: "Shortlisted", style: "Blue" }, { label: "Reject", status: "Rejected", style: "Red" }],
  Qualified:           [{ label: "Shortlist", status: "Shortlisted",style: "Blue"  }, { label: "Reject", status: "Rejected", style: "Red" }],
  Shortlisted:         [{ label: "Hire",      status: "Hired",      style: "Green" }, { label: "Reject", status: "Rejected", style: "Red" }],
  Rejected:            [{ label: "Re-qualify",status: "Qualified",  style: "Green" }],
  Hired:               [],
  Withdrawn:           [],
};

// ── Helpers ───────────────────────────────────────────────────────────────────

const STATUS_COLOR: Record<string, string> = {
  Submitted:           styles.statusAmber,
  AssessmentPending:   styles.statusAmber,
  AssessmentCompleted: styles.statusAmber,
  Qualified:           styles.statusGreen,
  Shortlisted:         styles.statusGreen,
  Hired:               styles.statusGreen,
  Rejected:            styles.statusRed,
  Withdrawn:           styles.statusRed,
};

const INTEGRITY_COLOR: Record<string, string> = {
  Clean:      "var(--green-600)",
  Suspicious: "var(--amber-600)",
  Critical:   "var(--red-600)",
};

function ScoreBar({ value, label, color = "var(--blue-500)" }: { value: number; label: string; color?: string }) {
  return (
    <div className={styles.scoreBarBlock}>
      <div className={styles.scoreBarHead}>
        <span className={styles.scoreBarLabel}>{label}</span>
        <span className={styles.scoreBarPct}>{value.toFixed(1)}%</span>
      </div>
      <div className={styles.scoreBarTrack}>
        <div className={styles.scoreBarFill} style={{ width: `${Math.min(value, 100)}%`, ["--bar-color" as string]: color }} />
      </div>
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function ApplicantProfile() {
  const { id: campaignId, applicantId: aId } = useParams<{ id: string; applicantId: string }>();
  const [searchParams] = useSearchParams();
  const from = searchParams.get("from");
  const candidateIds = searchParams.get("candidateIds");
  const backTo =
    from === "shortlist"
      ? `/hr/campaigns/${campaignId}/shortlist`
      : from === "compare"
      ? `/hr/campaigns/${campaignId}/compare${candidateIds ? `?candidateIds=${candidateIds}` : ""}`
      : from === "behavioral"
      ? `/hr/behavioral-flags`
      : `/hr/campaigns/${campaignId}/applicants`;
  const backLabel =
    from === "shortlist" ? "Back to Shortlist"
    : from === "compare" ? "Back to Comparison"
    : from === "behavioral" ? "Back to Behavioral Flags"
    : "Back to Applicants";

  const [statusLoading, setStatusLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  // Single dedicated endpoint — no more list scan
  const { data: applicant, loading, error, refetch } = useApiData<ApplicantProfileDto>(
    campaignId && aId ? ENDPOINTS.HR.APPLICANT(campaignId, aId) : "",
    { enabled: !!campaignId && !!aId }
  );

  async function updateStatus(newStatus: string) {
    if (!campaignId || !aId) return;
    setStatusLoading(true);
    setToast(null);
    try {
      await api.put(ENDPOINTS.HR.UPDATE_APPLICANT_STATUS(campaignId, aId), { status: newStatus });
      setToast({ msg: `Status updated to ${newStatus}.`, ok: true });
      refetch();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to update status.";
      setToast({ msg, ok: false });
    } finally {
      setStatusLoading(false);
    }
  }

  if (loading) return <DashboardSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  if (!applicant) {
    return (
      <div className={styles.page}>
        <div className={styles.topBar}>
          <Link to={backTo} className={styles.backLink}>
            <ArrowLeftIcon size={16} /> {backLabel}
          </Link>
        </div>
        <div className={styles.notFound}>Applicant not found in this campaign.</div>
      </div>
    );
  }

  const statusCls = STATUS_COLOR[applicant.status] ?? styles.statusAmber;

  return (
    <div className={styles.page}>

      {/* ── Top bar ──────────────────────────────────────────────────── */}
      <div className={styles.topBar}>
        <Link to={backTo} className={styles.backLink}>
          <ArrowLeftIcon size={16} /> {backLabel}
        </Link>
        <div className={styles.topBarMain}>
          <div>
            <h1 className={styles.pageTitle}>{applicant.candidateName}</h1>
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

        {/* ── Sidebar ──────────────────────────────────────────────── */}
        <div className={styles.sidebar}>

          {/* Identity card */}
          <div className={styles.card}>
            <div className={styles.avatarCircle}>{applicant.candidateName.slice(0, 2).toUpperCase()}</div>
            <h2 className={styles.candidateName}>{applicant.candidateName}</h2>
            <div className={styles.metaItems}>
              <div className={styles.metaItem}><MailIcon size={14} /><span>{applicant.email}</span></div>
              {applicant.phone    && <div className={styles.metaItem}><PhoneIcon  size={14} /><span>{applicant.phone}</span></div>}
              {applicant.location && <div className={styles.metaItem}><MapPinIcon size={14} /><span>{applicant.location}</span></div>}
            </div>
            <div className={`${styles.statusBadge} ${statusCls}`}>{applicant.status}</div>

            {/* HR status-action buttons */}
            {(STATUS_ACTIONS[applicant.status]?.length ?? 0) > 0 && (
              <div className={styles.statusActions}>
                {STATUS_ACTIONS[applicant.status].map(action => (
                  <button
                    key={action.status}
                    disabled={statusLoading}
                    onClick={() => updateStatus(action.status)}
                    className={`${styles.actionBtn} ${styles[`actionBtn${action.style}`]}`}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}
            {toast && (
              <div className={`${styles.statusToast} ${toast.ok ? "" : styles.statusToastError}`}>
                {toast.msg}
              </div>
            )}
          </div>

          {/* Application summary */}
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Application Info</h3>
            <div className={styles.scoreList}>
              <div className={styles.scoreRow}>
                <span className={styles.scoreLabel}>Applied</span>
                <span className={styles.scoreVal}>{new Date(applicant.appliedAt).toLocaleDateString()}</span>
              </div>
              {applicant.overallScore != null && (
                <div className={styles.scoreRow}>
                  <span className={styles.scoreLabel}>Overall Score</span>
                  <span className={styles.scoreVal}>{applicant.overallScore.toFixed(1)}%</span>
                </div>
              )}
              {applicant.behavioralStats?.integrityStatus && (
                <div className={styles.scoreRow}>
                  <span className={styles.scoreLabel}>Integrity</span>
                  <span className={styles.scoreVal} style={{
                    color: INTEGRITY_COLOR[applicant.behavioralStats.integrityStatus] ?? "inherit",
                    fontWeight: 500,
                  }}>
                    {applicant.behavioralStats.integrityStatus}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Skills */}
          {(applicant.skills?.length ?? 0) > 0 && (
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Skills</h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {applicant.skills.map(s => (
                  <span key={s.id} style={{
                    padding: "3px 10px",
                    background: "var(--blue-50)", color: "var(--blue-700)",
                    borderRadius: "var(--radius-full)", fontSize: "var(--text-xs)", fontWeight: 500,
                  }}>
                    {s.skillName}{s.level ? ` · ${s.level}` : ""}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Documents */}
          {(applicant.documents?.length ?? 0) > 0 && (
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Documents</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {applicant.documents.map(doc => (
                  <a key={doc.id} href={doc.downloadUrl} target="_blank" rel="noreferrer"
                    style={{ fontSize: "var(--text-sm)", color: "var(--blue-600)", textDecoration: "underline" }}>
                    📄 {doc.originalFileName}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Main column ──────────────────────────────────────────── */}
        <div className={styles.mainCol}>

          {/* Professional Summary */}
          {applicant.professionalSummary && (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Professional Summary</h2>
              <p style={{ fontSize: "var(--text-sm)", color: "var(--zinc-700)", lineHeight: 1.7 }}>
                {applicant.professionalSummary}
              </p>
            </div>
          )}

          {/* Assessment Scores */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Assessment Scores</h2>
            {applicant.overallScore != null || applicant.technicalScore != null || applicant.softSkillsScore != null ? (
              <>
                {applicant.overallScore    != null && <ScoreBar label="Overall Score"     value={applicant.overallScore}    color="var(--blue-500)"   />}
                {applicant.technicalScore  != null && <ScoreBar label="Technical Score"   value={applicant.technicalScore}  color="var(--indigo-500)" />}
                {applicant.softSkillsScore != null && <ScoreBar label="Soft Skills Score" value={applicant.softSkillsScore} color="var(--purple-500)" />}
              </>
            ) : (
              <p className={styles.muted}>
                Assessment not completed yet. Scores will appear after the candidate submits the assessment and ranking is generated.
              </p>
            )}
          </div>

          {/* Section Breakdown */}
          {(applicant.sectionResults?.length ?? 0) > 0 && (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Section Breakdown</h2>
              {applicant.sectionResults.map(s => (
                <ScoreBar key={s.sectionName} label={s.sectionName} value={s.percentage} color="var(--blue-400)" />
              ))}
            </div>
          )}

          {/* Behavioral Monitoring */}
          {applicant.behavioralStats && (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Behavioral Monitoring</h2>
              <div className={styles.scoreList}>
                {applicant.behavioralStats.timeSpentMinutes != null && (
                  <div className={styles.scoreRow}>
                    <span className={styles.scoreLabel}>Time Spent</span>
                    <span className={styles.scoreVal}>{applicant.behavioralStats.timeSpentMinutes} min</span>
                  </div>
                )}
                {applicant.behavioralStats.tabSwitches != null && (
                  <div className={styles.scoreRow}>
                    <span className={styles.scoreLabel}>Tab Switches</span>
                    <span className={styles.scoreVal} style={{ color: (applicant.behavioralStats.tabSwitches ?? 0) > 3 ? "var(--red-600)" : "inherit" }}>
                      {applicant.behavioralStats.tabSwitches}
                    </span>
                  </div>
                )}
                {applicant.behavioralStats.focusLosses != null && (
                  <div className={styles.scoreRow}>
                    <span className={styles.scoreLabel}>Focus Losses</span>
                    <span className={styles.scoreVal}>{applicant.behavioralStats.focusLosses}</span>
                  </div>
                )}
                {applicant.behavioralStats.answerChanges != null && (
                  <div className={styles.scoreRow}>
                    <span className={styles.scoreLabel}>Answer Changes</span>
                    <span className={styles.scoreVal}>{applicant.behavioralStats.answerChanges}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Experience */}
          {(applicant.experiences?.length ?? 0) > 0 && (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Experience</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {applicant.experiences.map((e, i) => (
                  <div key={i} style={{ borderLeft: "3px solid var(--blue-200)", paddingLeft: 12 }}>
                    <div style={{ fontSize: "var(--text-sm)", fontWeight: 500, color: "var(--zinc-900)" }}>{e.title}</div>
                    <div style={{ fontSize: "var(--text-sm)", color: "var(--zinc-600)" }}>{e.company}</div>
                    <div style={{ fontSize: "var(--text-xs)", color: "var(--zinc-500)" }}>{e.period}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {(applicant.educations?.length ?? 0) > 0 && (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Education</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {applicant.educations.map((e, i) => (
                  <div key={i} style={{ borderLeft: "3px solid var(--indigo-200)", paddingLeft: 12 }}>
                    <div style={{ fontSize: "var(--text-sm)", fontWeight: 500, color: "var(--zinc-900)" }}>{e.degree}</div>
                    <div style={{ fontSize: "var(--text-sm)", color: "var(--zinc-600)" }}>{e.institution}</div>
                    <div style={{ fontSize: "var(--text-xs)", color: "var(--zinc-500)" }}>{e.period}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

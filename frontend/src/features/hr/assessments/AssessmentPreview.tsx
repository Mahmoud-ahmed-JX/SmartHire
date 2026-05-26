// AssessmentPreview — GET /api/hr/assessments/:id → AssessmentDto
// AssessmentDto.sections is List<AssessmentSectionDto> with full section/question data
import { Link, useParams } from "react-router-dom";
import { ArrowLeftIcon, EditIcon, CheckCircle2Icon, ClockIcon, TargetIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import type { Assessment } from "../../../types";
import styles from "./AssessmentPreview.module.css";

export default function AssessmentPreview() {
  const { id } = useParams<{ id: string }>();
  const { data: assessment, loading, error, refetch } = useApiData<Assessment>(
    ENDPOINTS.HR.ASSESSMENT(id ?? ""), { enabled: !!id }
  );

  if (loading) return <DashboardSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;
  if (!assessment) {
    return (
      <div className={styles.page}>
        <Link to="/hr/assessments" className={styles.backLink}><ArrowLeftIcon size={16} /> Back to Assessments</Link>
        <div className={styles.notFound}>Assessment not found.</div>
      </div>
    );
  }

  const sections = assessment.sections ?? [];
  const totalQuestions = sections.reduce((n, s) => n + (s.questions?.length ?? 0), 0);

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link to="/hr/assessments" className={styles.backLink}><ArrowLeftIcon size={16} /> Back to Assessments</Link>
        <div className={styles.topBarMain}>
          <div>
            <div className={styles.titleRow}>
              <h1 className={styles.pageTitle}>{assessment.name}</h1>
              <span className={`${styles.statusBadge} ${assessment.status === "Published" ? styles.badgeGreen : styles.badgeAmber}`}>
                {assessment.status}
              </span>
            </div>
            <p className={styles.pageSubtitle}>{assessment.description ?? "No description"}</p>
          </div>
          <Link to={`/hr/assessments/${id}/edit`} className={styles.editBtn}>
            <EditIcon size={16} /> Edit Assessment
          </Link>
        </div>
      </div>

      {/* Stats — from AssessmentDto fields */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <TargetIcon size={20} className={styles.statIcon} />
          <div className={styles.statNum}>{sections.length}</div>
          <div className={styles.statLabel}>Sections</div>
        </div>
        <div className={styles.statCard}>
          <CheckCircle2Icon size={20} className={styles.statIcon} />
          <div className={styles.statNum}>{totalQuestions}</div>
          <div className={styles.statLabel}>Questions</div>
        </div>
        <div className={styles.statCard}>
          <ClockIcon size={20} className={styles.statIcon} />
          <div className={styles.statNum}>{assessment.durationMinutes}</div>
          <div className={styles.statLabel}>Minutes</div>
        </div>
        <div className={styles.statCard}>
          <TargetIcon size={20} className={styles.statIcon} />
          <div className={styles.statNum}>{assessment.difficulty}</div>
          <div className={styles.statLabel}>Difficulty</div>
        </div>
      </div>

      {/* Sections — from AssessmentDto.sections (AssessmentSectionDto[]) */}
      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Assessment Sections</h2>
        {sections.length === 0 ? (
          <p style={{ color: "var(--zinc-500)", padding: "1rem 0" }}>No sections added yet.</p>
        ) : (
          <div className={styles.sectionList}>
            {sections.map((s, i) => (
              <div key={s.id} className={styles.sectionRow}>
                <div className={styles.sectionNum}>{i + 1}</div>
                <div className={styles.sectionInfo}>
                  <div className={styles.sectionName}>{s.name}</div>
                  <div className={styles.sectionMeta}>
                    {s.questions?.length ?? 0} questions
                    {s.timeLimitMinutes ? ` · ${s.timeLimitMinutes} min` : ""}
                    {" · "}{s.type}
                  </div>
                </div>
                <div className={styles.sectionWeight}>{s.weightPercentage}% weight</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Settings */}
      <div className={styles.infoCard}>
        <h3 className={styles.infoTitle}>Settings</h3>
        <div className={styles.infoGrid}>
          <div>
            <span className={styles.infoLabel}>Created</span>
            <span className={styles.infoValue}>{new Date(assessment.createdAt).toLocaleDateString()}</span>
          </div>
          <div>
            <span className={styles.infoLabel}>Reusable</span>
            <span className={styles.infoValue}>{assessment.isReusable ? "Yes" : "No"}</span>
          </div>
          <div>
            <span className={styles.infoLabel}>Status</span>
            <span className={styles.infoValue}>{assessment.status}</span>
          </div>
          {assessment.instructions && (
            <div style={{ gridColumn: "1 / -1" }}>
              <span className={styles.infoLabel}>Candidate Instructions</span>
              <span className={styles.infoValue}>{assessment.instructions}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

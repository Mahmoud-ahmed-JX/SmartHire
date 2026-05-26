import { Link, useParams } from "react-router-dom";
import { ArrowLeftIcon, EditIcon, UsersIcon, ClockIcon, TrendingUpIcon, FileTextIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import type { HiringCampaign } from "../../../types";
import styles from "./CampaignDetails.module.css";

export default function CampaignDetails() {
  const { id } = useParams<{ id: string }>();
  const { data: c, loading, error, refetch } = useApiData<HiringCampaign>(
    ENDPOINTS.HR.CAMPAIGN(id ?? ""), { enabled: !!id }
  );
  // Fetch campaign analytics for real applicant count
  const { data: analytics } = useApiData<{
    totalApplicants: number; totalAttempts: number;
    completionRate: number; passRate: number; averageScore: number;
  }>(id ? `/hr/campaigns/${id}/analytics` : "", { enabled: !!id });

  if (loading) return <DashboardSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;
  if (!c)      return null;


  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link to="/hr/campaigns" className={styles.backLink}><ArrowLeftIcon size={16} /> Back to Campaigns</Link>
        <div className={styles.topBarRight}>
          <span className={`${styles.statusBadge} ${c.status === "Published" ? styles.statusPublished : c.status === "Draft" ? styles.statusDraft : styles.statusClosed}`}>{c.status}</span>
        </div>
      </div>

      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>{c.title}</h1>
          <p className={styles.pageSubtitle}>{c.location} · {c.employmentType} · {c.workMode}</p>
        </div>
      </div>

      {/* Quick stats */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}><div className={`${styles.statIcon} ${styles.iconBlue}`}><UsersIcon size={20} className={styles.iconBlueInner} /></div><div className={styles.statNum}>{analytics?.totalApplicants ?? 0}</div><div className={styles.statLabel}>Total Applicants</div></div>
        <div className={styles.statCard}><div className={`${styles.statIcon} ${styles.iconAmber}`}><ClockIcon size={20} className={styles.iconAmberInner} /></div><div className={styles.statNum}>{new Date(c.applicationDeadline).toLocaleDateString()}</div><div className={styles.statLabel}>Deadline</div></div>
        <div className={styles.statCard}><div className={`${styles.statIcon} ${styles.iconGreen}`}><TrendingUpIcon size={20} className={styles.iconGreenInner} /></div><div className={styles.statNum}>{c.numberOfPositions}</div><div className={styles.statLabel}>Open Positions</div></div>
      </div>

      <div className={styles.mainGrid}>
        {/* Description */}
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Job Description</h2>
          <p className={styles.descText}>{c.description}</p>
          {c.responsibilities && (
            <>
              <h3 className={styles.subTitle}>Responsibilities</h3>
              <ul className={styles.list}>
                {c.responsibilities.split("\n").filter(Boolean).map((r, i) => (
                  <li key={i}>{r.replace(/^[-*]\s*/, "")}</li>
                ))}
              </ul>
            </>
          )}
          {c.requiredSkills?.length > 0 && (
            <>
              <h3 className={styles.subTitle}>Required Skills</h3>
              <div className={styles.skillTags}>{c.requiredSkills.map((s, i) => <span key={s.id ?? i} className={styles.tag}>{s.skillName}</span>)}</div>
            </>
          )}
        </div>

        <div>
          {/* Applicant distribution */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Applicant Distribution</h2>
            <p style={{color:"var(--zinc-500)",padding:"0.5rem 0"}}>View <Link to={`/hr/campaigns/${c.id}/applicants`} style={{color:"var(--blue-600)"}}>Applicants Pipeline</Link> for status breakdown.</p>
          </div>

          {/* Quick actions */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Actions</h2>
            <div className={styles.actionList}>
              <Link to={`/hr/campaigns/${c.id}/applicants`} className={styles.actionBtn}><UsersIcon size={16} /> View Applicants</Link>
              <Link to={`/hr/campaigns/${c.id}/ranked-shortlist`} className={styles.actionBtn}><TrendingUpIcon size={16} /> Ranked Shortlist</Link>
              <Link to={`/hr/campaigns/${c.id}/threshold-rules`} className={styles.actionBtn}><FileTextIcon size={16} /> Threshold Rules</Link>
              <Link to={`/hr/campaigns/${c.id}/behavioral-flags`} className={styles.actionBtn}><FileTextIcon size={16} /> Behavioral Flags</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

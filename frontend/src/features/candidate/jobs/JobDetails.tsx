import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeftIcon, MapPinIcon, BriefcaseIcon, DollarSignIcon, ClockIcon, Building2Icon, BookmarkIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { useData } from "../../../context/DataContext";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import type { Job } from "../../../types";
import styles from "./JobDetails.module.css";

export default function JobDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { savedJobIds, toggleSaveJob } = useData();
  const { data: job, loading, error, refetch } = useApiData<Job>(ENDPOINTS.JOBS.DETAIL(id ?? ""), { enabled: !!id });

  const bookmarked = savedJobIds.has(id ?? "");

  if (loading) return <DashboardSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;
  if (!job)    return null;

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link to="/candidate/jobs" className={styles.backLink}><ArrowLeftIcon size={16} />Back to Jobs</Link>
        <div className={styles.topBarRight}>
          <div>
            <h1 className={styles.pageTitle}>{job.title}</h1>
            <p className={styles.pageSubtitle}>{job.companyName}</p>
          </div>
          <div className={styles.topActions}>
            <button onClick={() => toggleSaveJob(id ?? "")} className={styles.bookmarkBtn}>
              <BookmarkIcon size={18} className={bookmarked ? styles.bookmarked : ""} />
              {bookmarked ? "Saved" : "Save"}
            </button>
            <button onClick={() => navigate(`/candidate/jobs/${id}/apply`)} className={styles.applyBtn}>Apply Now</button>
          </div>
        </div>
      </div>

      <div className={styles.layout}>
        <div className={styles.main}>
          <div className={styles.card}>
            <h2 className={styles.sectionTitle}>Job Overview</h2>
            <div className={styles.metaRow}>
              <span><MapPinIcon size={15} />{job.location}</span>
              <span><BriefcaseIcon size={15} />{job.employmentType}</span>
              <span><Building2Icon size={15} />{job.workMode}</span>
              {job.salaryMin && job.salaryMax && (
                <span><DollarSignIcon size={15} />{job.salaryMin.toLocaleString()} – {job.salaryMax.toLocaleString()}</span>
              )}
              <span><ClockIcon size={15} />Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}</span>
            </div>
          </div>

          <div className={styles.card}>
            <h2 className={styles.sectionTitle}>Description</h2>
            <p className={styles.body}>{job.description}</p>
          </div>

          {job.responsibilities && (
            <div className={styles.card}>
              <h2 className={styles.sectionTitle}>Responsibilities</h2>
              <ul className={styles.list}>
                {job.responsibilities.split("\n").filter(Boolean).map((r, i) => (
                  <li key={i}>{r.replace(/^[-*]\s*/, "")}</li>
                ))}
              </ul>
            </div>
          )}

          {(job.requiredSkills?.length ?? 0) > 0 && (
            <div className={styles.card}>
              <h2 className={styles.sectionTitle}>Required Skills</h2>
              <div className={styles.tags}>{job.requiredSkills?.map((s, i) => <span key={s.id ?? i} className={styles.tag}>{s.skillName}</span>)}</div>
            </div>
          )}

          {(job.preferredSkills?.length ?? 0) > 0 && (
            <div className={styles.card}>
              <h2 className={styles.sectionTitle}>Preferred Skills</h2>
              <div className={styles.tags}>{job.preferredSkills?.map((s, i) => <span key={s.id ?? i} className={`${styles.tag} ${styles.tagMuted}`}>{s.skillName}</span>)}</div>
            </div>
          )}
        </div>

        <div className={styles.sidebar}>
          <div className={styles.card}>
            <h3 className={styles.sideTitle}>Apply Now</h3>
            <p className={styles.sideSub}>Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}</p>
            {job.requireAssessment && <p className={styles.sideNote}>⚠️ This role requires an assessment</p>}
            <button onClick={() => navigate(`/candidate/jobs/${id}/apply`)} className={styles.applyBtnFull}>Apply for this Position</button>
          </div>
        </div>
      </div>
    </div>
  );
}

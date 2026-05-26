import { Link } from "react-router-dom";
import { BookmarkIcon, MapPinIcon, BriefcaseIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { useData } from "../../../context/DataContext";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import type { Job } from "../../../types";
import styles from "./SavedJobs.module.css";

export default function SavedJobs() {
  const { data: jobsData, loading, error, refetch } = useApiData<{ items: Job[] }>(ENDPOINTS.JOBS.LIST);
  const jobs = jobsData?.items ?? [];
  const { savedJobIds, toggleSaveJob } = useData();

  const saved = jobs.filter(j => savedJobIds.has(j.id));

  if (loading) return <ListSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Saved Jobs</h1>
        <p className={styles.pageSubtitle}>{saved.length} job{saved.length !== 1 ? "s" : ""} saved</p>
      </div>

      {saved.length === 0 ? (
        <div className={styles.empty}>
          <BookmarkIcon size={40} className={styles.emptyIcon} />
          <h2 className={styles.emptyTitle}>No saved jobs yet</h2>
          <p className={styles.emptyText}>Browse jobs and bookmark ones you're interested in.</p>
          <Link to="/candidate/jobs" className={styles.browseLink}>Browse Jobs</Link>
        </div>
      ) : (
        <div className={styles.list}>
          {saved.map(j => (
            <div key={j.id} className={styles.card}>
              <div className={styles.cardMain}>
                <div>
                  <Link to={`/candidate/jobs/${j.id}`} className={styles.title}>{j.title}</Link>
                  <div className={styles.meta}>
                    <span>{j.companyName}</span>
                    <span><MapPinIcon size={13} />{j.location}</span>
                    <span><BriefcaseIcon size={13} />{j.employmentType}</span>
                  </div>
                  {(j.requiredSkills ?? []).length > 0 && (
                    <div className={styles.tags}>{(j.requiredSkills ?? []).slice(0, 5).map((s, i) => <span key={s.id ?? i} className={styles.tag}>{s.skillName}</span>)}</div>
                  )}
                </div>
                <div className={styles.actions}>
                  <button onClick={() => toggleSaveJob(j.id)} className={styles.unsaveBtn}><BookmarkIcon size={16} /> Unsave</button>
                  <Link to={`/candidate/jobs/${j.id}/apply`} className={styles.applyBtn}>Apply</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

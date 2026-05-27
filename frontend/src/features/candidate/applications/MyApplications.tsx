import { Link } from "react-router-dom";
import { BriefcaseIcon, CheckCircle2Icon, XCircleIcon, TrendingUpIcon, ArrowRightIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import EmptyState from "../../../components/EmptyState";
import type { CandidateApplication, ApplicationStatus } from "../../../types";
import styles from "./MyApplications.module.css";

const STATUS_CFG: Record<ApplicationStatus, { label: string; Icon: typeof CheckCircle2Icon; cls: string }> = {
  Submitted:           { label: "Submitted",            Icon: BriefcaseIcon,      cls: styles.statusBlue     },
  AssessmentPending:   { label: "Assessment Pending",   Icon: TrendingUpIcon,     cls: styles.statusAmber    },
  AssessmentCompleted: { label: "Assessment Completed", Icon: CheckCircle2Icon,   cls: styles.statusIndigo   },
  Qualified:           { label: "Qualified",            Icon: CheckCircle2Icon,   cls: styles.statusGreen    },
  Shortlisted:         { label: "Shortlisted",          Icon: CheckCircle2Icon,   cls: styles.statusPurple   },
  Rejected:            { label: "Not Selected",         Icon: XCircleIcon,        cls: styles.statusRed      },
  Hired:               { label: "Hired 🎉",             Icon: CheckCircle2Icon,   cls: styles.statusGreen    },
  Withdrawn:           { label: "Withdrawn",            Icon: XCircleIcon,        cls: styles.statusRed      },
};

export default function MyApplications() {
  const { data: appsData, loading, error, refetch } = useApiData<{ items: CandidateApplication[]; totalCount: number }>(ENDPOINTS.CANDIDATE.APPLICATIONS);
  const applications = appsData?.items ?? [];

  async function handleWithdraw(id: string) {
    try { await api.delete(ENDPOINTS.CANDIDATE.WITHDRAW(id)); refetch(); } catch {}
  }

  if (loading) return <ListSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  if (applications.length === 0) {
    return <EmptyState icon="📝" title="No applications yet" description="Browse jobs and apply to see them here." actionLabel="Browse Jobs" actionTo="/candidate/jobs" />;
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}><h1 className={styles.pageTitle}>My Applications</h1><p className={styles.pageSubtitle}>{applications.length} application{applications.length !== 1 ? "s" : ""} submitted</p></div>

      <div className={styles.appsList}>
        {applications.map(app => {
          const cfg = STATUS_CFG[app.status] ?? STATUS_CFG.Submitted;
          const hasResults = !!app.attemptId && ["AssessmentCompleted", "Qualified", "Shortlisted", "Rejected", "Hired"].includes(app.status);
          return (
            <div key={app.id} className={`${styles.appCard} ${cfg.cls}`}>
              <div className={styles.appCardTop}>
                <div><Link to={`/candidate/jobs/${app.campaignId}`} className={styles.jobTitle}>{app.campaignTitle}</Link><div className={styles.companyName}>{app.companyName}</div></div>
                <div className={styles.statusWrap}><cfg.Icon size={16} /><span className={styles.statusLabel}>{cfg.label}</span></div>
              </div>
              <div className={styles.appCardBottom}>
                <span className={styles.metaItem}>Applied {new Date(app.submittedAt).toLocaleDateString()}</span>
                <div className={styles.actions}>
                  {app.status === "AssessmentPending" && app.assessmentId && (
                    <Link to={`/candidate/assessment/${app.assessmentId}`} className={styles.takeAssessBtn}>
                      Take Assessment <ArrowRightIcon size={14} />
                    </Link>
                  )}
                  {app.status === "AssessmentPending" && !app.assessmentId && (
                    <Link to="/candidate" className={styles.takeAssessBtn}>View Assessment →</Link>
                  )}
                  {hasResults && (
                    <Link to={`/candidate/results/${app.attemptId}`} className={styles.viewResultsBtn}>
                      View Results <ArrowRightIcon size={14} />
                    </Link>
                  )}
                  {app.status === "Submitted" && (
                    <button onClick={() => handleWithdraw(app.id)} className={styles.withdrawBtn}>Withdraw</button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

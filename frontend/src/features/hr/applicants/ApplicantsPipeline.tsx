import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeftIcon, SearchIcon, UsersIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import EmptyState from "../../../components/EmptyState";
import styles from "./ApplicantsPipeline.module.css";

type StatusFilter = "all" | "Qualified" | "AssessmentCompleted" | "Submitted" | "Rejected";

interface Applicant {
  applicationId: string; candidateProfileId: string; fullName: string; email: string;
  submittedAt: string; status: string; overallScore?: number; finalRank?: number;
}

const STATUS_STYLE: Record<string, string> = {
  Qualified:           styles.statusQualified,
  AssessmentCompleted: styles.statusReview,
  Submitted:           styles.statusSubmitted,
  Rejected:            styles.statusRejected,
  Shortlisted:         styles.statusQualified,
};
const STATUS_LABEL: Record<string, string> = {
  Qualified: "Qualified", AssessmentCompleted: "Under Review",
  Submitted: "Submitted", Rejected: "Rejected", Shortlisted: "Shortlisted",
};

export default function ApplicantsPipeline() {
  const { id } = useParams<{ id: string }>();
  const { data: rawData, loading, error, refetch } = useApiData<{ items: Applicant[]; totalCount: number }>(
    ENDPOINTS.HR.APPLICANTS(id ?? ""), { enabled: !!id }
  );
  const applicants = rawData?.items ?? [];
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");

  const visible = applicants
    .filter(a => filter === "all" || a.status === filter)
    .filter(a => a.fullName.toLowerCase().includes(search.toLowerCase()) || a.email.toLowerCase().includes(search.toLowerCase()));

  const counts: Record<string, number> = { all: applicants.length };
  for (const a of applicants) counts[a.status] = (counts[a.status] ?? 0) + 1;

  if (loading) return <ListSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link to={`/hr/campaigns/${id}`} className={styles.backLink}><ArrowLeftIcon size={16} /> Back to Campaign</Link>
        <div className={styles.topBarMain}>
          <div><h1 className={styles.pageTitle}>Applicants Pipeline</h1><p className={styles.pageSubtitle}>{applicants.length} total applicant{applicants.length !== 1 ? "s" : ""}</p></div>
          {applicants.length > 0 && (
            <Link to={`/hr/campaigns/${id}/ranked-shortlist`} className={styles.shortlistBtn}>View Ranked Shortlist →</Link>
          )}
        </div>
      </div>

      <div className={styles.filterBar}>
        <div className={styles.tabs}>
          {(["all","Submitted","AssessmentCompleted","Qualified","Rejected"] as StatusFilter[]).map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`${styles.tab} ${filter === f ? styles.tabActive : ""}`}>
              {f === "all" ? "All" : STATUS_LABEL[f] ?? f} ({f === "all" ? counts.all : (counts[f] ?? 0)})
            </button>
          ))}
        </div>
        <div className={styles.searchWrap}>
          <SearchIcon size={18} className={styles.searchIcon} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..." className={styles.searchInput} />
        </div>
      </div>

      {visible.length === 0
        ? <EmptyState icon="👥" title="No applicants" description={filter !== "all" ? "No applicants with this status." : "No applications submitted yet."} />
        : (
          <div className={styles.tableCard}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Candidate</th>
                  <th className={styles.th}>Status</th>
                  <th className={styles.th}>Overall</th>
                  <th className={styles.th}>Technical</th>
                  <th className={styles.th}>Soft Skills</th>
                  <th className={styles.th}>Integrity</th>
                  <th className={styles.th}>Applied</th>
                  <th className={styles.th}></th>
                </tr>
              </thead>
              <tbody>
                {visible.map(a => (
                  <tr key={a.applicationId} className={styles.tr}>
                    <td className={styles.td}>
                      <div className={styles.candidateCell}>
                        <div className={styles.avatar}>{a.fullName.slice(0,2).toUpperCase()}</div>
                        <div>
                          <div className={styles.candidateName}>{a.fullName}</div>
                          <div className={styles.candidateEmail}>{a.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className={styles.td}><span className={`${styles.statusBadge} ${STATUS_STYLE[a.status] ?? ""}`}>{STATUS_LABEL[a.status] ?? a.status}</span></td>
                    <td className={styles.td}>{a.overallScore > 0 ? `${a.overallScore.toFixed(1)}%` : "—"}</td>
                    <td className={styles.td}>{a.overallScore > 0 ? `${a.overallScore.toFixed(1)}%` : "—"}</td>
                    <td className={styles.td}>{a.overallScore > 0 ? `${a.overallScore.toFixed(1)}%` : "—"}</td>
                    <td className={styles.td}><span className={`${styles.integrityBadge} ${"—" === "Clean" ? styles.intClean : "—" === "Warning" ? styles.intWarning : styles.intFlagged}`}>{"—"}</span></td>
                    <td className={styles.td}>{new Date(a.submittedAt).toLocaleDateString()}</td>
                    <td className={styles.td}><Link to={`/hr/campaigns/${id}/applicants/${a.applicationId}`} className={styles.viewBtn}>View →</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      }
    </div>
  );
}

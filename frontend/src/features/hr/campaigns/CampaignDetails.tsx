import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import { ArrowLeftIcon, UsersIcon, ClockIcon, TrendingUpIcon, FileTextIcon, TrashIcon, BellIcon, FileCheckIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import type { HiringCampaign, Assessment } from "../../../types";
import styles from "./CampaignDetails.module.css";

interface LinkForm {
  assessmentId: string;
  startDateTime: string;
  endDateTime: string;
  attemptsAllowed: string;
}

const LINK_INITIAL: LinkForm = { assessmentId: "", startDateTime: "", endDateTime: "", attemptsAllowed: "1" };

export default function CampaignDetails() {
  const { id } = useParams<{ id: string }>();
  const { data: c, loading, error, refetch } = useApiData<HiringCampaign>(
    ENDPOINTS.HR.CAMPAIGN(id ?? ""), { enabled: !!id }
  );
  const { data: analytics } = useApiData<{
    totalApplicants: number; totalAttempts: number;
    completionRate: number; passRate: number; averageScore: number;
  }>(id ? `/hr/campaigns/${id}/analytics` : "", { enabled: !!id });

  const { data: assessmentsData } = useApiData<Assessment[] | { items: Assessment[] }>(
    ENDPOINTS.HR.ASSESSMENTS, { enabled: !!id }
  );
  const assessments: Assessment[] = Array.isArray(assessmentsData)
    ? assessmentsData
    : (assessmentsData as any)?.items ?? [];

  const [linkForm, setLinkForm]   = useState<LinkForm>(LINK_INITIAL);
  const [linked, setLinked]       = useState(false);
  const [linkErr, setLinkErr]     = useState("");
  const [linkMsg, setLinkMsg]     = useState("");
  const [linking, setLinking]     = useState(false);
  const [notifying, setNotifying] = useState(false);

  async function handleLink() {
    if (!linkForm.assessmentId || !linkForm.startDateTime || !linkForm.endDateTime) {
      setLinkErr("All fields are required"); return;
    }
    setLinking(true); setLinkErr(""); setLinkMsg("");
    try {
      await api.post(ENDPOINTS.HR.LINK_ASSESSMENT(id!), {
        assessmentId: linkForm.assessmentId,
        startDateTime: new Date(linkForm.startDateTime).toISOString(),
        endDateTime: new Date(linkForm.endDateTime).toISOString(),
        attemptsAllowed: +linkForm.attemptsAllowed,
      });
      setLinked(true);
      setLinkMsg("Assessment linked successfully.");
    } catch (e: any) {
      setLinkErr(e.message ?? "Failed to link assessment");
    } finally {
      setLinking(false);
    }
  }

  async function handleUnlink() {
    setLinking(true); setLinkErr(""); setLinkMsg("");
    try {
      await api.delete(ENDPOINTS.HR.UNLINK_ASSESSMENT(id!));
      setLinked(false);
      setLinkForm(LINK_INITIAL);
      setLinkMsg("Assessment unlinked.");
    } catch (e: any) {
      setLinkErr(e.message ?? "Failed to unlink assessment");
    } finally {
      setLinking(false);
    }
  }

  async function handleNotify() {
    setNotifying(true); setLinkErr(""); setLinkMsg("");
    try {
      await api.post(ENDPOINTS.HR.NOTIFY_APPLICANTS(id!));
      setLinkMsg("Applicants notified successfully.");
    } catch (e: any) {
      setLinkErr(e.message ?? "Failed to notify applicants");
    } finally {
      setNotifying(false);
    }
  }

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

      {/* Assessment Link */}
      <div className={styles.card}>
        <h2 className={styles.cardTitle}><FileCheckIcon size={18} /> Assessment Link</h2>
        {!linked ? (
          <div className={styles.linkForm}>
            <div className={styles.linkFields}>
              <div className={styles.linkField}>
                <label className={styles.linkLabel}>Assessment</label>
                <select className={styles.linkSelect} value={linkForm.assessmentId}
                  onChange={e => setLinkForm(p => ({ ...p, assessmentId: e.target.value }))}>
                  <option value="">Select assessment…</option>
                  {assessments.filter(a => a.status === "Published").map(a => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
              <div className={styles.linkField}>
                <label className={styles.linkLabel}>Start Date/Time</label>
                <input type="datetime-local" className={styles.linkInput}
                  value={linkForm.startDateTime}
                  onChange={e => setLinkForm(p => ({ ...p, startDateTime: e.target.value }))} />
              </div>
              <div className={styles.linkField}>
                <label className={styles.linkLabel}>End Date/Time</label>
                <input type="datetime-local" className={styles.linkInput}
                  value={linkForm.endDateTime}
                  onChange={e => setLinkForm(p => ({ ...p, endDateTime: e.target.value }))} />
              </div>
              <div className={styles.linkField}>
                <label className={styles.linkLabel}>Attempts Allowed</label>
                <input type="number" min={1} className={styles.linkInput}
                  value={linkForm.attemptsAllowed}
                  onChange={e => setLinkForm(p => ({ ...p, attemptsAllowed: e.target.value }))} />
              </div>
            </div>
            {linkErr && <div className={styles.linkErr}>{linkErr}</div>}
            {linkMsg && <div className={styles.linkOk}>{linkMsg}</div>}
            <button onClick={handleLink} disabled={linking} className={styles.linkBtn}>
              <FileCheckIcon size={14} /> {linking ? "Linking…" : "Link Assessment"}
            </button>
          </div>
        ) : (
          <div className={styles.linkedState}>
            {linkMsg && <div className={styles.linkOk}>{linkMsg}</div>}
            {linkErr && <div className={styles.linkErr}>{linkErr}</div>}
            <div className={styles.linkedActions}>
              <button onClick={handleNotify} disabled={notifying} className={styles.notifyBtn}>
                <BellIcon size={14} /> {notifying ? "Notifying…" : "Notify Applicants"}
              </button>
              <button onClick={handleUnlink} disabled={linking} className={styles.unlinkBtn}>
                <TrashIcon size={14} /> {linking ? "Unlinking…" : "Unlink Assessment"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

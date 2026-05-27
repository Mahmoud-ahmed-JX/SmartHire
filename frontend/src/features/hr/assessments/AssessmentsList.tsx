import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PlusIcon, SearchIcon, EditIcon, CheckCircle2Icon, FileTextIcon, TrendingUpIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import EmptyState from "../../../components/EmptyState";
import type { Assessment } from "../../../types";
import styles from "./AssessmentsList.module.css";

const TrashIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>;
const EyeIcon  = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>;

export default function AssessmentsList() {
  const navigate = useNavigate();
  const { data: assData, loading, error, refetch } = useApiData<Assessment[] | { items: Assessment[] }>(ENDPOINTS.HR.ASSESSMENTS);
  const assessments: Assessment[] = Array.isArray(assData) ? assData : (assData as any)?.items ?? [];
  const [filter, setFilter]       = useState<"all"|"Published"|"Draft">("all");
  const [search, setSearch]       = useState("");
  const [showModal, setShowModal] = useState(false);
  const [deleteTarget, setDelete] = useState<string | null>(null);
  const [toast, setToast]         = useState("");

  const visible = assessments
    .filter(a => filter === "all" || a.status === filter)
    .filter(a => a.name.toLowerCase().includes(search.toLowerCase()));

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(""), 3000); }

  async function handlePublish(id: string) {
    try { await api.post(ENDPOINTS.HR.PUBLISH_ASSESSMENT(id)); refetch(); showToast("Assessment published"); } catch (e: any) { showToast(e.message); }
  }
  async function handleArchive(id: string) {
    try { await api.post(ENDPOINTS.HR.ARCHIVE_ASSESSMENT(id)); refetch(); showToast("Assessment archived"); } catch (e: any) { showToast(e.message); }
  }
  async function handleDuplicate(id: string) {
    try { await api.post(ENDPOINTS.HR.DUPLICATE_ASSESSMENT(id)); refetch(); showToast("Assessment duplicated"); } catch (e: any) { showToast(e.message); }
  }
  async function handleDelete(id: string) {
    try { await api.delete(ENDPOINTS.HR.ASSESSMENT(id)); setDelete(null); refetch(); showToast("Assessment deleted"); } catch (e: any) { showToast(e.message); }
  }

  if (loading) return <ListSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  const stats = {
    total:     assessments.length,
    published: assessments.filter(a => a.status === "Published").length,
    draft:     assessments.filter(a => a.status === "Draft").length,
  };

  return (
    <div className={styles.page}>
      {toast && <div className={styles.toast}><CheckCircle2Icon size={16} /> {toast}</div>}

      <div className={styles.topBar}>
        <div><h1 className={styles.pageTitle}>Assessments</h1><p className={styles.pageSubtitle}>Build and manage assessments across campaigns</p></div>
        <button onClick={() => setShowModal(true)} className={styles.createBtn}><PlusIcon size={16} /> Create Assessment</button>
      </div>

      <div className={styles.statsGrid}>
        {[
          { Icon: FileTextIcon,    cls: styles.iconBlue,   inner: styles.iconBlueInner,  val: stats.total,     label: "Total"     },
          { Icon: CheckCircle2Icon, cls: styles.iconGreen, inner: styles.iconGreenInner, val: stats.published, label: "Published" },
          { Icon: TrendingUpIcon,  cls: styles.iconPurple, inner: styles.iconPurpleInner,val: stats.draft,     label: "Draft"     },
        ].map(s => (
          <div key={s.label} className={styles.statCard}>
            <div className={`${styles.statIcon} ${s.cls}`}><s.Icon size={20} className={s.inner} /></div>
            <div className={styles.statNum}>{s.val}</div>
            <div className={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className={styles.filterBar}>
        <div className={styles.searchWrap}><SearchIcon size={18} className={styles.searchIcon} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search assessments..." className={styles.searchInput} /></div>
        <div className={styles.filterBtns}>{(["all","Published","Draft"] as const).map(f => <button key={f} onClick={() => setFilter(f)} className={`${styles.filterBtn} ${filter === f ? styles.filterBtnActive : ""}`}>{f === "all" ? "All" : f}</button>)}</div>
      </div>

      {visible.length === 0
        ? <EmptyState icon="📋" title="No assessments" description="Create your first assessment." actionLabel="Create" onAction={() => setShowModal(true)} />
        : (
          <div className={styles.listCard}>
            {visible.map(a => (
              <div key={a.id} className={styles.row}>
                <div className={styles.rowLeft}>
                  <div className={`${styles.statusDot} ${a.status === "Published" ? styles.dotGreen : styles.dotAmber}`} />
                  <div>
                    <Link to={`/hr/assessments/${a.id}/preview`} className={styles.assessName}>{a.name}</Link>
                    <div className={styles.assessMeta}>{a.sections?.length ?? 0} sections · {a.durationMinutes} min · {a.difficulty}</div>
                  </div>
                </div>
                <div className={styles.rowRight}>
                  <span className={`${styles.statusBadge} ${a.status === "Published" ? styles.badgeGreen : styles.badgeAmber}`}>{a.status}</span>
                  {a.status === "Draft"     && <button onClick={() => handlePublish(a.id)} className={styles.publishSmBtn}>Publish</button>}
                  {a.status === "Published" && <button onClick={() => handleArchive(a.id)} className={styles.archiveSmBtn}>Archive</button>}
                  <Link to={`/hr/assessments/${a.id}/preview`} className={styles.iconBtn} title="Preview"><EyeIcon /></Link>
                  <Link to={`/hr/assessments/${a.id}/edit`}    className={styles.iconBtn} title="Edit"><EditIcon size={15} /></Link>
                  <button onClick={() => handleDuplicate(a.id)} className={`${styles.iconBtn} ${styles.iconBtnDup}`} title="Duplicate">⎘</button>
                  <button onClick={() => setDelete(a.id)} className={styles.iconBtnDanger} title="Delete"><TrashIcon /></button>
                </div>
              </div>
            ))}
          </div>
        )
      }

      {/* Creation modal */}
      {showModal && (
        <div className={styles.modalBackdrop} onClick={() => setShowModal(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>Create Assessment</h2>
            <div className={styles.optionGrid}>
              <button onClick={() => { navigate("/hr/assessments/create"); setShowModal(false); }} className={styles.optionCard}>
                <div className={styles.optionIcon}>✏️</div><div className={styles.optionTitle}>From Scratch</div><div className={styles.optionDesc}>Build fully custom questions and sections</div>
              </button>
              <button onClick={() => { navigate("/hr/assessments/create?template=t1"); setShowModal(false); }} className={styles.optionCard}>
                <div className={styles.optionIcon}>📋</div><div className={styles.optionTitle}>Use Template</div><div className={styles.optionDesc}>Start from a ready-made role template</div>
              </button>
            </div>
            <button onClick={() => setShowModal(false)} className={styles.modalClose}>Cancel</button>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <div className={styles.modalBackdrop}>
          <div className={styles.confirmModal}>
            <h3 className={styles.confirmTitle}>Delete Assessment?</h3>
            <p className={styles.confirmDesc}>This action cannot be undone.</p>
            <div className={styles.confirmBtns}>
              <button onClick={() => setDelete(null)} className={styles.cancelBtn}>Cancel</button>
              <button onClick={() => handleDelete(deleteTarget)} className={styles.deleteBtn}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

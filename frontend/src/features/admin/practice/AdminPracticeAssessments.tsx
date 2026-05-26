// Admin practice assessments — uses ENDPOINTS.ADMIN.PRACTICE_ASSESSMENTS
// Backend: AdminPracticeAssessmentsController [Authorize(Roles = "Admin")]
import { useState } from "react";
import { Link } from "react-router-dom";
import { PlusIcon, SearchIcon, EditIcon, CheckCircle2Icon, FileTextIcon, TargetIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import styles from "./AdminPracticeAssessments.module.css";

const TrashIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>;

interface PracticeAssessment { id: string; name: string; status: "Published"|"Draft"; durationMinutes: number; difficulty: string; sections: any[]; }

export default function AdminPracticeAssessments() {
  const { data: rawData, loading, error, refetch } = useApiData<{ items: PracticeAssessment[]; totalCount: number }>(ENDPOINTS.ADMIN.PRACTICE_ASSESSMENTS);
  const assessments = rawData?.items ?? [];
  const [search, setSearch]         = useState("");
  const [filter, setFilter]         = useState<"all"|"Published"|"Draft">("all");
  const [deleteTarget, setDelete]   = useState<string | null>(null);
  const [toast, setToast]           = useState("");

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(""), 3000); }

  const visible = assessments
    .filter(a => filter === "all" || a.status === filter)
    .filter(a => a.name.toLowerCase().includes(search.toLowerCase()));

  async function handlePublish(id: string) {
    try { await api.post(ENDPOINTS.ADMIN.PUBLISH_PRACTICE(id)); refetch(); showToast("Assessment published — visible to all candidates"); } catch (e: any) { showToast(e.message); }
  }
  async function handleArchive(id: string) {
    try { await api.post(ENDPOINTS.ADMIN.ARCHIVE_PRACTICE(id)); refetch(); showToast("Assessment archived"); } catch (e: any) { showToast(e.message); }
  }
  async function handleDelete(id: string) {
    try { await api.delete(ENDPOINTS.ADMIN.PRACTICE_ASSESSMENT(id)); setDelete(null); refetch(); showToast("Assessment deleted"); } catch (e: any) { showToast(e.message); }
  }

  if (loading) return <ListSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  return (
    <div className={styles.page}>
      {toast && <div className={styles.toast}><CheckCircle2Icon size={16} /> {toast}</div>}

      <div className={styles.topBar}>
        <div><h1 className={styles.title}>Practice Assessments</h1><p className={styles.sub}>Platform-wide practice tests visible to all candidates — managed by Admin only</p></div>
        <Link to="/admin/practice-assessments/create" className={styles.createBtn}><PlusIcon size={16} /> Create Practice Assessment</Link>
      </div>

      <div className={styles.infoBanner}>
        <strong>Admin route:</strong> <code>POST /api/admin/practice-assessments</code> — Requires <code>Roles = "Admin"</code>. Practice assessments are owned by Platform Company (<code>00000000-0000-0000-0000-000000000001</code>).
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}><div className={styles.statIcon}><FileTextIcon size={20} className={styles.iconAmber} /></div><div className={styles.statNum}>{assessments.length}</div><div className={styles.statLabel}>Total</div></div>
        <div className={styles.statCard}><div className={styles.statIcon}><CheckCircle2Icon size={20} className={styles.iconGreen} /></div><div className={styles.statNum}>{assessments.filter(a => a.status === "Published").length}</div><div className={styles.statLabel}>Published</div></div>
        <div className={styles.statCard}><div className={styles.statIcon}><TargetIcon size={20} className={styles.iconBlue} /></div><div className={styles.statNum}>{assessments.filter(a => a.status === "Draft").length}</div><div className={styles.statLabel}>Drafts</div></div>
      </div>

      <div className={styles.filterBar}>
        <div className={styles.searchWrap}><SearchIcon size={18} className={styles.searchIcon} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search practice assessments..." className={styles.searchInput} /></div>
        <div className={styles.filterBtns}>{(["all","Published","Draft"] as const).map(f => <button key={f} onClick={() => setFilter(f)} className={`${styles.filterBtn} ${filter === f ? styles.filterBtnActive : ""}`}>{f === "all" ? "All" : f}</button>)}</div>
      </div>

      <div className={styles.listCard}>
        {visible.length === 0
          ? <div className={styles.empty}><FileTextIcon size={32} className={styles.emptyIcon} /><p>No practice assessments found.</p></div>
          : visible.map(a => (
            <div key={a.id} className={styles.row}>
              <div className={styles.rowLeft}>
                <div className={`${styles.statusDot} ${a.status === "Published" ? styles.dotGreen : styles.dotAmber}`} />
                <div>
                  <div className={styles.assessName}>{a.name}</div>
                  <div className={styles.assessMeta}>{a.sections?.length ?? 0} sections · {a.durationMinutes} min · {a.difficulty}</div>
                </div>
              </div>
              <div className={styles.rowRight}>
                <span className={`${styles.statusBadge} ${a.status === "Published" ? styles.badgeGreen : styles.badgeAmber}`}>{a.status}</span>
                {a.status === "Draft"     && <button onClick={() => handlePublish(a.id)} className={styles.publishBtn}>Publish</button>}
                {a.status === "Published" && <button onClick={() => handleArchive(a.id)} className={styles.archiveBtn}>Archive</button>}
                <Link to={`/admin/practice-assessments/${a.id}/edit`} className={styles.iconBtn} title="Edit"><EditIcon size={15} /></Link>
                <button onClick={() => setDelete(a.id)} className={styles.iconBtnDanger} title="Delete"><TrashIcon /></button>
              </div>
            </div>
          ))
        }
      </div>

      {deleteTarget && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modal}>
            <h3 className={styles.modalTitle}>Delete Practice Assessment?</h3>
            <p className={styles.modalDesc}>This will remove the assessment and all candidate practice history. This cannot be undone.</p>
            <div className={styles.modalBtns}>
              <button onClick={() => setDelete(null)} className={styles.cancelBtn}>Cancel</button>
              <button onClick={() => handleDelete(deleteTarget)} className={styles.deleteBtn}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

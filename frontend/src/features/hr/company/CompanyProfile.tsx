import { useState } from "react";
import { EditIcon, SaveIcon, UploadIcon, CheckCircle2Icon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import type { Company } from "../../../types";
import styles from "./CompanyProfile.module.css";

export default function CompanyProfile() {
  const { data: company, loading, error, refetch } = useApiData<Company>(ENDPOINTS.HR.COMPANY);
  const [editing, setEditing]   = useState(false);
  const [toast,   setToast]     = useState("");
  const [form, setForm]         = useState<Partial<Company>>({});

  function startEdit() { setForm({ ...company }); setEditing(true); }
  function cancelEdit() { setEditing(false); }

  async function handleSave() {
    try {
      await api.put(ENDPOINTS.HR.COMPANY, form);
      refetch(); setEditing(false);
      setToast("Company profile updated"); setTimeout(() => setToast(""), 3000);
    } catch (e: any) { setToast(e.message); }
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    const fd = new FormData(); fd.append("file", file);
    try { await api.upload(ENDPOINTS.HR.UPLOAD_LOGO, fd); refetch(); } catch {}
  }

  if (loading) return <ListSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;
  if (!company) return null;

  const d = editing ? form : company;

  const f = (key: keyof Company, label: string, type = "text") => (
    <div className={styles.field}>
      <label className={styles.label}>{label}</label>
      {editing
        ? <input type={type} value={String(d?.[key] ?? "")} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} className={styles.input} />
        : <div className={styles.readValue}>{d?.[key] || "—"}</div>
      }
    </div>
  );

  return (
    <div className={styles.page}>
      {toast && <div className={styles.toast}><CheckCircle2Icon size={16} /> {toast}</div>}

      <div className={styles.pageHeader}>
        <div><h1 className={styles.pageTitle}>Company Profile</h1><p className={styles.pageSubtitle}>Your employer branding visible to candidates</p></div>
        {!editing
          ? <button onClick={startEdit} className={styles.editBtn}><EditIcon size={16} /> Edit Profile</button>
          : <div className={styles.editActions}>
              <button onClick={cancelEdit} className={styles.cancelBtn}>Cancel</button>
              <button onClick={handleSave}  className={styles.saveBtn}><SaveIcon size={16} /> Save</button>
            </div>
        }
      </div>

      <div className={styles.grid}>
        <div className={styles.sidebar}>
          <div className={styles.logoCard}>
            <div className={styles.logoWrap}>
              {company.logoUrl ? <img src={company.logoUrl} alt="Logo" className={styles.logo} /> : <div className={styles.logoPlaceholder}>{company.name?.[0] ?? "C"}</div>}
            </div>
            <label className={styles.uploadLabel}><UploadIcon size={14} /> Upload Logo<input type="file" accept="image/*" onChange={handleLogoUpload} className={styles.hiddenInput} /></label>
          </div>
        </div>
        <div className={styles.mainCol}>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Basic Information</h2>
            <div className={styles.formBody}>
              {f("name", "Company Name")}
              <div className={styles.twoCol}>
                {f("industry", "Industry")}
                {f("companySize", "Company Size")}
              </div>
              {f("website", "Website")}
            </div>
          </div>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>About</h2>
            <div className={styles.field}>
              <label className={styles.label}>Description</label>
              {editing
                ? <textarea rows={4} value={form.description ?? ""} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className={styles.textarea} />
                : <div className={styles.readValue}>{company.description || "—"}</div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

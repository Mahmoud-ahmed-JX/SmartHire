import { useState, useEffect } from "react";
import { MailIcon, PhoneIcon, MapPinIcon, GitHubIcon, PlusIcon, EditIcon, SaveIcon, XIcon, CheckCircle2Icon, UploadIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import styles from "./CandidateProfile.module.css";

interface CandidateSkillDto {
  id: string;
  skillName: string;
  level?: string;
}

interface ProfileData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  location?: string;
  professionalSummary?: string;
  skillLevel?: string;
  skills: CandidateSkillDto[];
  gitHubUrl?: string;
  portfolioUrl?: string;
  profileCompletionPercentage?: number;
}

interface CandidateDocument {
  id: string;
  originalFileName: string;
  downloadUrl: string;
  documentType: string;
  isDefault: boolean;
  uploadedAt: string;
}

export default function CandidateProfile() {
  const { data: profile, loading, error, refetch } = useApiData<ProfileData>(ENDPOINTS.CANDIDATE.PROFILE);
  const { data: documents = [], refetch: refetchDocs } = useApiData<CandidateDocument[]>(ENDPOINTS.CANDIDATE.DOCUMENTS);

  const [editing, setEditing]   = useState(false);
  const [form, setForm]         = useState<Partial<ProfileData>>({});
  const [newSkill, setNewSkill] = useState("");
  const [toast, setToast]       = useState("");
  const [saving, setSaving]     = useState(false);
  const [uploadingCV, setUploadingCV] = useState(false);

  useEffect(() => { if (profile) setForm({ ...profile }); }, [profile]);

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(""), 3000); }

  async function handleSave() {
    setSaving(true);
    try {
      await api.put(ENDPOINTS.CANDIDATE.PROFILE, {
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone,
        location: form.location,
        professionalSummary: form.professionalSummary,
        skillLevel: form.skillLevel,
        gitHubUrl: form.gitHubUrl,
        portfolioUrl: form.portfolioUrl,
      });
      refetch();
      setEditing(false);
      showToast("Profile updated successfully");
    } catch (e: any) {
      showToast(e.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function addSkill() {
    const s = newSkill.trim();
    if (!s) return;
    try {
      await api.post(ENDPOINTS.CANDIDATE.PROFILE + "/skills", { skillName: s });
      setNewSkill("");
      refetch();
      showToast("Skill added");
    } catch (e: any) { showToast(e.message); }
  }

  async function removeSkill(skillId: string) {
    try {
      await api.delete(ENDPOINTS.CANDIDATE.PROFILE + `/skills/${skillId}`);
      refetch();
    } catch (e: any) { showToast(e.message); }
  }

  async function handleCVUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    setUploadingCV(true);
    try {
      await api.upload(ENDPOINTS.CANDIDATE.UPLOAD_CV, fd);
      refetchDocs();
      showToast("CV uploaded successfully");
    } catch (e: any) { showToast(e.message); }
    finally { setUploadingCV(false); }
  }

  async function setDefaultCV(id: string) {
    try {
      await api.put(ENDPOINTS.CANDIDATE.SET_DEFAULT_DOCUMENT(id));
      refetchDocs();
      refetch();
      showToast("Default CV updated");
    } catch (e: any) { showToast(e.message); }
  }

  async function deleteDocument(id: string) {
    try {
      await api.delete(ENDPOINTS.CANDIDATE.DOCUMENTS + `/${id}`);
      refetchDocs();
      showToast("Document removed");
    } catch (e: any) { showToast(e.message); }
  }

  if (loading) return <DashboardSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;
  if (!profile) return null;

  const p = editing ? form : profile;

  return (
    <div className={styles.page}>
      {toast && <div className={styles.toast}><CheckCircle2Icon size={16} />{toast}</div>}

      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>{profile.firstName} {profile.lastName}</h1>
          <p className={styles.pageSubtitle}>Profile {profile.profileCompletionPercentage}% complete</p>
        </div>
        <div className={styles.headerActions}>
          {editing ? (
            <>
              <button onClick={() => setEditing(false)} className={styles.cancelBtn}><XIcon size={16} /> Cancel</button>
              <button onClick={handleSave} disabled={saving} className={styles.saveBtn}><SaveIcon size={16} /> {saving ? "Saving…" : "Save"}</button>
            </>
          ) : (
            <button onClick={() => setEditing(true)} className={styles.editBtn}><EditIcon size={16} /> Edit Profile</button>
          )}
        </div>
      </div>

      <div className={styles.layout}>
        {/* Left — personal info */}
        <div className={styles.leftCol}>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Personal Information</h2>
            <div className={styles.fieldGrid}>
              {["firstName","lastName"].map(f => (
                <div key={f} className={styles.field}>
                  <label className={styles.label}>{f === "firstName" ? "First Name" : "Last Name"}</label>
                  {editing
                    ? <input className={styles.input} value={(p as any)[f] ?? ""} onChange={e => setForm(prev => ({ ...prev, [f]: e.target.value }))} />
                    : <div className={styles.value}>{(profile as any)[f]}</div>}
                </div>
              ))}
            </div>
            <div className={styles.field}>
              <label className={styles.label}><MailIcon size={14} /> Email</label>
              <div className={styles.value}>{profile.email}</div>
            </div>
            <div className={styles.field}>
              <label className={styles.label}><PhoneIcon size={14} /> Phone</label>
              {editing
                ? <input className={styles.input} value={p.phone ?? ""} onChange={e => setForm(prev => ({ ...prev, phone: e.target.value }))} placeholder="+1 (555) 000-0000" />
                : <div className={styles.value}>{profile.phone || <span className={styles.empty}>Not set</span>}</div>}
            </div>
            <div className={styles.field}>
              <label className={styles.label}><MapPinIcon size={14} /> Location</label>
              {editing
                ? <input className={styles.input} value={p.location ?? ""} onChange={e => setForm(prev => ({ ...prev, location: e.target.value }))} placeholder="City, Country" />
                : <div className={styles.value}>{profile.location || <span className={styles.empty}>Not set</span>}</div>}
            </div>
            <div className={styles.field}>
              <label className={styles.label}>GitHub URL</label>
              {editing
                ? <input className={styles.input} value={p.gitHubUrl ?? ""} onChange={e => setForm(prev => ({ ...prev, gitHubUrl: e.target.value }))} placeholder="https://github.com/username" />
                : profile.gitHubUrl
                  ? <a href={profile.gitHubUrl} target="_blank" className={styles.link}>{profile.gitHubUrl}</a>
                  : <div className={styles.value}><span className={styles.empty}>Not set</span></div>}
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Portfolio URL</label>
              {editing
                ? <input className={styles.input} value={p.portfolioUrl ?? ""} onChange={e => setForm(prev => ({ ...prev, portfolioUrl: e.target.value }))} placeholder="https://yourportfolio.com" />
                : profile.portfolioUrl
                  ? <a href={profile.portfolioUrl} target="_blank" className={styles.link}>{profile.portfolioUrl}</a>
                  : <div className={styles.value}><span className={styles.empty}>Not set</span></div>}
            </div>
          </div>

          {/* Documents / CVs */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Documents</h2>
              <label className={styles.uploadBtn}>
                {uploadingCV ? "Uploading…" : <><UploadIcon size={14} /> Upload CV</>}
                <input type="file" accept=".pdf,.doc,.docx" hidden onChange={handleCVUpload} disabled={uploadingCV} />
              </label>
            </div>
            {documents.length === 0 ? (
              <p className={styles.emptyText}>No documents uploaded yet.</p>
            ) : (
              <div className={styles.docList}>
                {documents.map(doc => (
                  <div key={doc.id} className={styles.docItem}>
                    <div>
                      <div className={styles.docName}>{doc.originalFileName}</div>
                      <div className={styles.docDate}>{new Date(doc.uploadedAt).toLocaleDateString()}</div>
                    </div>
                    <div className={styles.docActions}>
                      {doc.isDefault
                        ? <span className={styles.defaultBadge}>Default</span>
                        : <button onClick={() => setDefaultCV(doc.id)} className={styles.setDefaultBtn}>Set Default</button>}
                      <a href={doc.downloadUrl} target="_blank" className={styles.downloadBtn}>Download</a>
                      <button onClick={() => deleteDocument(doc.id)} className={styles.deleteBtn}><XIcon size={14} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right — summary & skills */}
        <div className={styles.rightCol}>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Professional Summary</h2>
            {editing
              ? <textarea className={styles.textarea} rows={5} value={p.professionalSummary ?? ""} onChange={e => setForm(prev => ({ ...prev, professionalSummary: e.target.value }))} placeholder="Write a brief professional summary…" />
              : <p className={styles.summary}>{profile.professionalSummary || <span className={styles.empty}>No summary added yet.</span>}</p>}
          </div>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Skills</h2>
            <div className={styles.skillTags}>
              {(profile.skills ?? []).map(s => (
                <span key={s.id} className={styles.skillTag}>
                  {s.skillName}
                  <button onClick={() => removeSkill(s.id)} className={styles.removeSkill}><XIcon size={10} /></button>
                </span>
              ))}
            </div>
            <div className={styles.addSkill}>
              <input
                className={styles.input}
                value={newSkill}
                onChange={e => setNewSkill(e.target.value)}
                onKeyDown={e => e.key === "Enter" && addSkill()}
                placeholder="Add a skill…"
              />
              <button onClick={addSkill} className={styles.addBtn}><PlusIcon size={16} /></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

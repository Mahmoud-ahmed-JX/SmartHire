import { useState, useEffect } from "react";
import { MailIcon, PhoneIcon, MapPinIcon, PlusIcon, EditIcon, SaveIcon, XIcon, CheckCircle2Icon, UploadIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { api, ApiValidationError } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import styles from "./CandidateProfile.module.css";

// ── Types ────────────────────────────────────────────────────────────────────

interface CandidateSkillDto {
  id: string;
  skillName: string;
  level?: string | null;
}

interface ProfileData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  location?: string;
  professionalSummary?: string;
  /** Overall candidate experience level: Junior / Mid-Level / Senior / Lead */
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

// ── Constants ────────────────────────────────────────────────────────────────

/** Overall experience level options — stored as profile.skillLevel */
const OVERALL_LEVELS = ["Junior", "Mid-Level", "Senior", "Lead"] as const;

/** Per-skill proficiency levels — sent to backend as AddSkillDto.level */
const SKILL_LEVELS = ["Beginner", "Intermediate", "Advanced", "Expert"] as const;
type SkillLevelKey = typeof SKILL_LEVELS[number];

// Level → CSS dot class (already defined in module.css)
const LEVEL_DOT_CLASS: Record<SkillLevelKey, string> = {
  Beginner:     styles.levelBeginner,
  Intermediate: styles.levelIntermediate,
  Advanced:     styles.levelAdvanced,
  Expert:       styles.levelExpert,
};

// Level → abbreviated label shown inside the coloured dot
const LEVEL_ABBR: Record<SkillLevelKey, string> = {
  Beginner:     "B",
  Intermediate: "I",
  Advanced:     "A",
  Expert:       "E",
};

// ── Helper ───────────────────────────────────────────────────────────────────

/** Extract a user-friendly message — handles ApiValidationError.errors[] */
function extractError(e: unknown): string {
  if (e instanceof ApiValidationError && e.errors.length > 0) {
    return e.errors.join(" · ");
  }
  if (e instanceof Error) return e.message;
  return "An unexpected error occurred.";
}

// ── Component ────────────────────────────────────────────────────────────────

export default function CandidateProfile() {
  const { data: profile, loading, error, refetch } = useApiData<ProfileData>(ENDPOINTS.CANDIDATE.PROFILE);
  const { data: documents = [], refetch: refetchDocs } = useApiData<CandidateDocument[]>(ENDPOINTS.CANDIDATE.DOCUMENTS);

  const [editing, setEditing]   = useState(false);
  const [form, setForm]         = useState<Partial<ProfileData>>({});
  const [saving, setSaving]     = useState(false);

  // Skill add form
  const [newSkillName,  setNewSkillName]  = useState("");
  const [newSkillLevel, setNewSkillLevel] = useState<SkillLevelKey>("Beginner");
  const [addingSkill,   setAddingSkill]   = useState(false);

  // Success toast (green) / error banner (red) — separate so they don't clash
  const [toast,     setToast]     = useState("");
  const [formError, setFormError] = useState("");

  const [uploadingCV, setUploadingCV] = useState(false);

  useEffect(() => { if (profile) setForm({ ...profile }); }, [profile]);

  function showToast(msg: string)  { setToast(msg);     setTimeout(() => setToast(""),     3000); }
  function showError(msg: string)  { setFormError(msg); setTimeout(() => setFormError(""), 6000); }

  // ── Save profile ──────────────────────────────────────────────────────────

  async function handleSave() {
    setSaving(true);
    setFormError("");
    try {
      await api.put(ENDPOINTS.CANDIDATE.PROFILE, {
        firstName:           form.firstName,
        lastName:            form.lastName,
        phone:               form.phone,
        location:            form.location,
        professionalSummary: form.professionalSummary,
        skillLevel:          form.skillLevel,
        gitHubUrl:           form.gitHubUrl,
        portfolioUrl:        form.portfolioUrl,
      });
      await refetch();
      setEditing(false);
      showToast("Profile updated successfully");
    } catch (e) {
      showError(extractError(e));
    } finally {
      setSaving(false);
    }
  }

  // ── Skills ────────────────────────────────────────────────────────────────

  async function addSkill() {
    const name = newSkillName.trim();
    if (!name) return;
    setAddingSkill(true);
    setFormError("");
    try {
      await api.post(ENDPOINTS.CANDIDATE.PROFILE + "/skills", {
        skillName: name,
        level:     newSkillLevel,
      });
      setNewSkillName("");
      setNewSkillLevel("Beginner");
      await refetch();
      showToast(`"${name}" added to your skills`);
    } catch (e) {
      showError(extractError(e));
    } finally {
      setAddingSkill(false);
    }
  }

  async function removeSkill(skillId: string) {
    setFormError("");
    try {
      await api.delete(ENDPOINTS.CANDIDATE.PROFILE + `/skills/${skillId}`);
      await refetch();
    } catch (e) {
      showError(extractError(e));
    }
  }

  // ── CV / Documents ────────────────────────────────────────────────────────

  async function handleCVUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = ""; // allow re-selecting same file after error
    const fd = new FormData();
    fd.append("file", file);
    setUploadingCV(true);
    setFormError("");
    try {
      await api.upload(ENDPOINTS.CANDIDATE.UPLOAD_CV, fd);
      await refetchDocs();
      showToast("CV uploaded successfully");
    } catch (err) {
      showError(extractError(err));
    } finally {
      setUploadingCV(false);
    }
  }

  async function setDefaultCV(id: string) {
    try {
      await api.put(ENDPOINTS.CANDIDATE.SET_DEFAULT_DOCUMENT(id));
      await refetchDocs();
      await refetch();
      showToast("Default CV updated");
    } catch (e) { showError(extractError(e)); }
  }

  async function deleteDocument(id: string) {
    try {
      await api.delete(ENDPOINTS.CANDIDATE.DOCUMENTS + `/${id}`);
      await refetchDocs();
      showToast("Document removed");
    } catch (e) { showError(extractError(e)); }
  }

  // ── Render ────────────────────────────────────────────────────────────────

  if (loading) return <DashboardSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;
  if (!profile) return null;

  const p = editing ? form : profile;

  return (
    <div className={styles.page}>

      {toast && (
        <div className={styles.toast}><CheckCircle2Icon size={16} /> {toast}</div>
      )}

      {formError && (
        <div style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 16px",
          background:"var(--red-50)", border:"1px solid var(--red-200)",
          borderRadius:"var(--radius)", fontSize:"var(--text-sm)", color:"var(--red-700)" }}>
          ⚠ {formError}
        </div>
      )}

      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>{profile.firstName} {profile.lastName}</h1>
          <p className={styles.pageSubtitle}>Profile {profile.profileCompletionPercentage ?? 0}% complete</p>
        </div>
        <div className={styles.headerActions}>
          {editing ? (
            <>
              <button onClick={() => { setEditing(false); setFormError(""); }} className={styles.cancelBtn}>
                <XIcon size={16} /> Cancel
              </button>
              <button onClick={handleSave} disabled={saving} className={styles.saveBtn}>
                <SaveIcon size={16} /> {saving ? "Saving…" : "Save"}
              </button>
            </>
          ) : (
            <button onClick={() => setEditing(true)} className={styles.editBtn}>
              <EditIcon size={16} /> Edit Profile
            </button>
          )}
        </div>
      </div>

      <div className={styles.layout}>

        {/* LEFT column */}
        <div className={styles.leftCol}>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Personal Information</h2>
            <div className={styles.fieldGrid}>
              {(["firstName", "lastName"] as const).map(f => (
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
              <label className={styles.label}>
                Experience Level
                <span style={{ fontSize:"var(--text-xs)", color:"var(--zinc-400)", fontWeight:400, marginLeft:4 }}>
                  — your overall seniority
                </span>
              </label>
              {editing ? (
                <select className={styles.select} value={p.skillLevel ?? ""}
                  onChange={e => setForm(prev => ({ ...prev, skillLevel: e.target.value || undefined }))}>
                  <option value="">— Select level —</option>
                  {OVERALL_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              ) : (
                <div className={styles.value}>
                  {profile.skillLevel
                    ? <span style={{ padding:"3px 10px", background:"var(--blue-50)", color:"var(--blue-700)",
                        borderRadius:"var(--radius-full)", fontSize:"var(--text-xs)", fontWeight:500 }}>
                        {profile.skillLevel}
                      </span>
                    : <span className={styles.empty}>Not set</span>}
                </div>
              )}
            </div>

            <div className={styles.field}>
              <label className={styles.label}>GitHub URL</label>
              {editing
                ? <input className={styles.input} value={p.gitHubUrl ?? ""} onChange={e => setForm(prev => ({ ...prev, gitHubUrl: e.target.value }))} placeholder="https://github.com/username" />
                : profile.gitHubUrl
                  ? <a href={profile.gitHubUrl} target="_blank" rel="noreferrer" className={styles.link}>{profile.gitHubUrl}</a>
                  : <div className={styles.value}><span className={styles.empty}>Not set</span></div>}
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Portfolio URL</label>
              {editing
                ? <input className={styles.input} value={p.portfolioUrl ?? ""} onChange={e => setForm(prev => ({ ...prev, portfolioUrl: e.target.value }))} placeholder="https://yourportfolio.com" />
                : profile.portfolioUrl
                  ? <a href={profile.portfolioUrl} target="_blank" rel="noreferrer" className={styles.link}>{profile.portfolioUrl}</a>
                  : <div className={styles.value}><span className={styles.empty}>Not set</span></div>}
            </div>
          </div>

          {/* Documents */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Documents</h2>
              <label className={styles.uploadBtn}>
                {uploadingCV ? "Uploading..." : <><UploadIcon size={14} /> Upload CV</>}
                <input type="file" accept=".pdf,.doc,.docx" hidden onChange={handleCVUpload} disabled={uploadingCV} />
              </label>
            </div>
            <p style={{ fontSize:"var(--text-xs)", color:"var(--zinc-400)", marginTop:-8 }}>
              PDF or Word only (.pdf, .doc, .docx) - Max 5 MB
            </p>
            {(documents as CandidateDocument[]).length === 0 ? (
              <p className={styles.empty} style={{ marginTop:12 }}>No documents uploaded yet.</p>
            ) : (
              <div className={styles.docList}>
                {(documents as CandidateDocument[]).map((doc: CandidateDocument) => (
                  <div key={doc.id} className={styles.docRow}>
                    <div className={styles.docInfo}>
                      <span className={styles.docName}>document {doc.originalFileName}</span>
                      {doc.isDefault && <span className={styles.defaultBadge}>Default</span>}
                    </div>
                    <div className={styles.docActions}>
                      <a href={doc.downloadUrl} target="_blank" rel="noreferrer" className={styles.docLink}>Download</a>
                      {!doc.isDefault && (
                        <button onClick={() => setDefaultCV(doc.id)} className={styles.setDefaultBtn}>Set Default</button>
                      )}
                      <button onClick={() => deleteDocument(doc.id)} className={styles.docDeleteBtn}><XIcon size={14} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT column */}
        <div className={styles.rightCol}>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Professional Summary</h2>
            {editing ? (
              <textarea className={styles.textarea} rows={5} value={p.professionalSummary ?? ""}
                onChange={e => setForm(prev => ({ ...prev, professionalSummary: e.target.value }))}
                placeholder="Tell employers about yourself, your experience, and what makes you a great candidate..." />
            ) : (
              <p className={styles.summaryText}>
                {profile.professionalSummary || <span className={styles.empty}>No summary yet. Click Edit Profile to add one.</span>}
              </p>
            )}
          </div>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Skills</h2>

            {(profile.skills?.length ?? 0) > 0 ? (
              <div className={styles.skillsList}>
                {profile.skills.map(s => {
                  const lvl = (s.level ?? "") as SkillLevelKey;
                  const dotCls = LEVEL_DOT_CLASS[lvl] ?? styles.levelBeginner;
                  const abbr   = LEVEL_ABBR[lvl]   ?? "B";
                  return (
                    <div key={s.id} className={styles.skillChip}>
                      <span className={`${styles.levelDot} ${dotCls}`} title={s.level ?? "Beginner"}>{abbr}</span>
                      <span className={styles.skillName}>{s.skillName}</span>
                      {s.level && <span className={styles.skillLevelLabel}>{s.level}</span>}
                      <button onClick={() => removeSkill(s.id)} className={styles.skillRemove} title="Remove skill">
                        <XIcon size={12} />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className={styles.empty} style={{ marginBottom:12 }}>
                No skills added yet. Add skills matching job requirements to appear in recommendations.
              </p>
            )}

            <div className={styles.addSkillRow}>
              <input className={styles.skillInput} value={newSkillName}
                onChange={e => setNewSkillName(e.target.value)}
                placeholder="Skill name (e.g. React)"
                onKeyDown={e => e.key === "Enter" && addSkill()} />
              <select className={styles.skillLevelSelect} value={newSkillLevel}
                onChange={e => setNewSkillLevel(e.target.value as SkillLevelKey)}
                title="Proficiency level for this specific skill">
                {SKILL_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
              <button onClick={addSkill} disabled={addingSkill || !newSkillName.trim()} className={styles.addSkillBtn}>
                <PlusIcon size={14} /> {addingSkill ? "Adding..." : "Add"}
              </button>
            </div>
            <p style={{ fontSize:"var(--text-xs)", color:"var(--zinc-400)", marginTop:6 }}>
              The level you choose is the proficiency for that specific skill (e.g. React - Intermediate).
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeftIcon, UploadIcon, CheckCircle2Icon } from "../../../components/Icons";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { ServerErrors } from "../../../components/ApiStates";
import { useApiData } from "../../../hooks/useApiData";
import type { Job, CandidateDocument } from "../../../types";
import styles from "./ApplicationFlow.module.css";

const STEPS = [
  { n: 1, title: "Review Profile",   sub: "Verify your information" },
  { n: 2, title: "Upload Documents", sub: "Resume & cover letter" },
  { n: 3, title: "Submit",           sub: "Final review" },
];

export default function ApplicationFlow() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedCV, setSelectedCV] = useState<string>("");
  const [coverLetter, setCoverLetter] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const { data: job } = useApiData<Job>(ENDPOINTS.JOBS.DETAIL(id ?? ""), { enabled: !!id });
  const { data: documents = [], refetch: refetchDocs } = useApiData<CandidateDocument[]>(ENDPOINTS.CANDIDATE.DOCUMENTS);
  const { data: profile } = useApiData<{ firstName: string; lastName: string; email: string; phone?: string; location?: string }>(ENDPOINTS.CANDIDATE.PROFILE);

  useEffect(() => {
    const def = documents.find(d => d.isDefault);
    if (def) setSelectedCV(def.id);
  }, [documents]);

  async function handleUploadNewCV() {
    if (!cvFile) return;
    const fd = new FormData();
    fd.append("file", cvFile);
    setUploading(true);
    try {
      await api.upload(ENDPOINTS.CANDIDATE.UPLOAD_CV, fd);
      await refetchDocs();
    } catch (e) { setError(e); }
    finally { setUploading(false); }
  }

  function validateStep2(): boolean {
    if (!selectedCV && documents.length > 0) { setError(new Error("Please select a CV to include with your application")); return false; }
    if (job?.requireCoverLetter && !coverLetter.trim()) { setError(new Error("A cover letter is required for this position")); return false; }
    setError(null);
    return true;
  }

  async function handleSubmit() {
    if (!validateStep2()) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.post(ENDPOINTS.JOBS.APPLY(id ?? ""), {
        cvDocumentId: selectedCV || null,
        coverLetterText: coverLetter || null,
      });
      navigate("/candidate/applications");
    } catch (e: any) {
      setError(e);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link to={`/candidate/jobs/${id}`} className={styles.backLink}><ArrowLeftIcon size={16} />Back to Job</Link>
        <h1 className={styles.pageTitle}>{job ? `Apply to ${job.companyName}` : "Apply"}</h1>
        <p className={styles.pageSubtitle}>{job?.title}</p>
      </div>

      <div className={styles.layout}>
        {/* Step sidebar */}
        <div className={styles.stepSidebar}>
          {STEPS.map(s => (
            <div key={s.n} className={`${styles.stepItem} ${step === s.n ? styles.stepActive : step > s.n ? styles.stepDone : ""}`}>
              <div className={`${styles.stepCircle} ${step === s.n ? styles.stepCircleActive : step > s.n ? styles.stepCircleDone : styles.stepCircleIdle}`}>
                {step > s.n ? <CheckCircle2Icon size={20} /> : s.n}
              </div>
              <div>
                <div className={styles.stepTitle}>{s.title}</div>
                <div className={styles.stepSub}>{s.sub}</div>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.content}>
          {step === 1 && (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Review Your Profile</h2>
              <p className={styles.hint}>Please make sure your profile is up to date before applying.</p>
              {profile && (
                <div className={styles.reviewGrid}>
                  <div><span className={styles.rl}>Name</span><span>{profile.firstName} {profile.lastName}</span></div>
                  <div><span className={styles.rl}>Email</span><span>{profile.email}</span></div>
                  {profile.phone && <div><span className={styles.rl}>Phone</span><span>{profile.phone}</span></div>}
                  {profile.location && <div><span className={styles.rl}>Location</span><span>{profile.location}</span></div>}
                </div>
              )}
              <div className={styles.navRow}>
                <span />
                <button onClick={() => setStep(2)} className={styles.nextBtn}>Continue →</button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Select or Upload CV</h2>
              {documents.length > 0 && (
                <div className={styles.cvList}>
                  {documents.map(doc => (
                    <label key={doc.id} className={`${styles.cvOption} ${selectedCV === doc.id ? styles.cvSelected : ""}`}>
                      <input type="radio" name="cv" value={doc.id} checked={selectedCV === doc.id} onChange={() => setSelectedCV(doc.id)} />
                      <span>{doc.originalFileName}</span>
                      {doc.isDefault && <span className={styles.defaultBadge}>Default</span>}
                    </label>
                  ))}
                </div>
              )}
              <div className={styles.uploadRow}>
                <label className={styles.uploadLabel}>
                  <UploadIcon size={16} /> {cvFile ? cvFile.name : "Upload new CV"}
                  <input type="file" accept=".pdf,.doc,.docx" hidden onChange={e => setCvFile(e.target.files?.[0] ?? null)} />
                </label>
                {cvFile && <button onClick={handleUploadNewCV} disabled={uploading} className={styles.uploadBtn}>{uploading ? "Uploading…" : "Upload"}</button>}
              </div>
              {job?.requireCoverLetter && (
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Cover Letter *</label>
                  <textarea rows={5} className={styles.textarea} value={coverLetter} onChange={e => setCoverLetter(e.target.value)} placeholder="Write your cover letter…" />
                </div>
              )}
              {!job?.requireCoverLetter && (
                <div className={styles.field}>
                  <label className={styles.fieldLabel}>Cover Letter (optional)</label>
                  <textarea rows={4} className={styles.textarea} value={coverLetter} onChange={e => setCoverLetter(e.target.value)} placeholder="Optional: write a cover letter…" />
                </div>
              )}
              <div className={styles.navRow}>
                <button onClick={() => setStep(1)} className={styles.backBtn}>← Back</button>
                <button onClick={() => { if (validateStep2()) setStep(3); }} className={styles.nextBtn}>Continue →</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Submit Application</h2>
              <p className={styles.hint}>You're applying for <strong>{job?.title}</strong> at <strong>{job?.companyName}</strong>.</p>
              {job?.requireAssessment && (
                <div className={styles.assessmentNote}>
                  ⚠️ This role requires completing an assessment after submission.
                </div>
              )}
              <ServerErrors error={error} />
              <div className={styles.navRow}>
                <button onClick={() => setStep(2)} className={styles.backBtn}>← Back</button>
                <button onClick={handleSubmit} disabled={submitting} className={styles.submitBtn}>
                  {submitting ? "Submitting…" : "Submit Application"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

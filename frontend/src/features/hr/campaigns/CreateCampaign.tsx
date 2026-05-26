import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeftIcon, CheckCircle2Icon, AlertCircleIcon } from "../../../components/Icons";
import { api } from "../../../services/api";
import { ServerErrors } from "../../../components/ApiStates";
import { ENDPOINTS } from "../../../services/endpoints";
import { useApiData } from "../../../hooks/useApiData";
import type { HiringCampaign } from "../../../types";
import styles from "./CreateCampaign.module.css";

const DEPTS   = ["Engineering","Product","Design","Marketing","Sales","Operations","HR","Finance","Legal","Other"];
const TYPES   = ["FullTime","PartTime","Contract","Internship"];
const TYPE_LBL: Record<string, string> = { FullTime:"Full-time", PartTime:"Part-time", Contract:"Contract", Internship:"Internship" };
const MODES   = ["Onsite","Remote","Hybrid"];
const MODE_LBL: Record<string, string> = { Onsite:"On-site", Remote:"Remote", Hybrid:"Hybrid" };
const EDUS    = ["HighSchool","Associate","Bachelor","Master","PhD","Any"];
const EDU_LBL: Record<string, string> = { HighSchool:"High School", Associate:"Associate's", Bachelor:"Bachelor's", Master:"Master's", PhD:"PhD", Any:"Any" };

const STEPS = [
  { n: 1, label: "Basic Information"   },
  { n: 2, label: "Job Details"         },
  { n: 3, label: "Requirements"        },
  { n: 4, label: "Timeline & Settings" },
];

interface FormData {
  title: string; department: string; employmentType: string; workMode: string; location: string;
  description: string; responsibilities: string; benefits: string;
  salaryMin: string; salaryMax: string;
  educationLevel: string; requiredExperienceYears: string; requiredSkills: string; preferredSkills: string;
  applicationDeadline: string; numberOfPositions: string;
  requireAssessment: boolean; enableAutomaticFiltering: boolean; requireCoverLetter: boolean; enableBehavioralMonitoring: boolean;
}

const INITIAL: FormData = {
  title:"", department:"Engineering", employmentType:"FullTime", workMode:"Onsite", location:"",
  description:"", responsibilities:"", benefits:"",
  salaryMin:"", salaryMax:"",
  educationLevel:"Bachelor", requiredExperienceYears:"", requiredSkills:"", preferredSkills:"",
  applicationDeadline:"", numberOfPositions:"1",
  requireAssessment:false, enableAutomaticFiltering:false, requireCoverLetter:false, enableBehavioralMonitoring:false,
};

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <span className={styles.fieldError}><AlertCircleIcon size={12} /> {msg}</span>;
}

export default function CreateCampaign() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { data: existing } = useApiData<HiringCampaign>(ENDPOINTS.HR.CAMPAIGN(id ?? ""), { enabled: isEdit });

  const [step, setStep]     = useState(1);
  const [form, setForm]     = useState<FormData>(INITIAL);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState<unknown>(null);

  const isPublished = existing?.status === "Published";

  function blurCheck(key: keyof FormData) {
    switch (key) {
      case "title":        if (!form.title.trim())             setErrors(p => ({...p, title: "Job title is required"})); break;
      case "location":     if (!form.location.trim())          setErrors(p => ({...p, location: "Location is required"})); break;
      case "description":  if (!form.description.trim())       setErrors(p => ({...p, description: "Job description is required"})); break;
      case "applicationDeadline":
        if (!form.applicationDeadline) setErrors(p => ({...p, applicationDeadline: "Application deadline is required"}));
        else if (new Date(form.applicationDeadline) <= new Date()) setErrors(p => ({...p, applicationDeadline: "Deadline must be a future date"}));
        break;
      case "numberOfPositions":
        if (!form.numberOfPositions || +form.numberOfPositions < 1) setErrors(p => ({...p, numberOfPositions: "At least 1 position required"}));
        break;
    }
  }

  useEffect(() => {
    if (existing) {
      setForm({
        title: existing.title ?? "",
        department: existing.department ?? "Engineering",
        employmentType: existing.employmentType ?? "FullTime",
        workMode: existing.workMode ?? "Onsite",
        location: existing.location ?? "",
        description: existing.description ?? "",
        responsibilities: existing.responsibilities ?? "",
        benefits: existing.benefits ?? "",
        salaryMin: existing.salaryMin ? String(existing.salaryMin) : "",
        salaryMax: existing.salaryMax ? String(existing.salaryMax) : "",
        educationLevel: existing.educationLevel ?? "Bachelor",
        requiredExperienceYears: existing.requiredExperienceYears != null ? String(existing.requiredExperienceYears) : "",
        requiredSkills: (existing.requiredSkills ?? []).map((s: any) => s.skillName ?? s).join(", "),
        preferredSkills: (existing.preferredSkills ?? []).map((s: any) => s.skillName ?? s).join(", "),
        applicationDeadline: existing.applicationDeadline ? existing.applicationDeadline.split("T")[0] : "",
        numberOfPositions: String(existing.numberOfPositions ?? 1),
        requireAssessment: existing.requireAssessment ?? false,
        enableAutomaticFiltering: existing.enableAutomaticFiltering ?? false,
        requireCoverLetter: existing.requireCoverLetter ?? false,
        enableBehavioralMonitoring: existing.enableBehavioralMonitoring ?? false,
      });
    }
  }, [existing]);

  function set(key: keyof FormData, val: string | boolean) {
    setForm(p => ({ ...p, [key]: val }));
    setErrors(p => ({ ...p, [key]: undefined }));
  }

  function validateStep(s: number): boolean {
    const e: Partial<Record<keyof FormData, string>> = {};
    if (s === 1) {
      if (!form.title.trim()) e.title = "Job title is required";
      if (!form.location.trim()) e.location = "Location is required";
      if (form.salaryMin && form.salaryMax && +form.salaryMin > +form.salaryMax) e.salaryMax = "Max salary must be ≥ min salary";
    }
    if (s === 2) {
      if (!form.description.trim()) e.description = "Job description is required";
    }
    if (s === 4) {
      if (!form.applicationDeadline) e.applicationDeadline = "Application deadline is required";
      else if (new Date(form.applicationDeadline) <= new Date()) e.applicationDeadline = "Deadline must be a future date";
      if (!form.numberOfPositions || +form.numberOfPositions < 1) e.numberOfPositions = "At least 1 position required";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function validate(): boolean {
    return validateStep(1) && validateStep(2) && validateStep(4);
  }

  async function handleSave(publish = false) {
    if (!validate()) return;
    setSaving(true); setSaveErr(null);
    const payload = {
      title: form.title,
      department: form.department,
      employmentType: form.employmentType,
      workMode: form.workMode,
      location: form.location,
      description: form.description,
      responsibilities: form.responsibilities,
      benefits: form.benefits,
      salaryMin: form.salaryMin ? +form.salaryMin : null,
      salaryMax: form.salaryMax ? +form.salaryMax : null,
      educationLevel: form.educationLevel,
      requiredExperienceYears: form.requiredExperienceYears ? +form.requiredExperienceYears : 0,
      requiredSkills: form.requiredSkills.split(",").map(s => s.trim()).filter(Boolean),
      preferredSkills: form.preferredSkills.split(",").map(s => s.trim()).filter(Boolean),
      applicationDeadline: form.applicationDeadline,
      numberOfPositions: +form.numberOfPositions,
      requireAssessment: form.requireAssessment,
      enableAutomaticFiltering: form.enableAutomaticFiltering,
      requireCoverLetter: form.requireCoverLetter,
      enableBehavioralMonitoring: form.enableBehavioralMonitoring,
    };
    try {
      let campaignId = id;
      if (isEdit) {
        await api.put(ENDPOINTS.HR.CAMPAIGN(id!), payload);
      } else {
        const created = await api.post<{ id: string }>(ENDPOINTS.HR.CAMPAIGNS, payload);
        campaignId = created.id;
      }
      if (publish && campaignId) await api.post(ENDPOINTS.HR.PUBLISH(campaignId));
      navigate("/hr/campaigns");
    } catch (e: any) {
      setSaveErr(e);
    } finally {
      setSaving(false);
    }
  }

  function renderStep() {
    switch (step) {
      case 1: return (
        <div className={styles.stepContent}>
          <h2 className={styles.stepTitle}>Basic Information</h2>
          <div className={styles.field}>
            <label className={styles.label}>Job Title *</label>
            <input className={`${styles.input} ${errors.title ? styles.inputErr : ""}`} value={form.title} onChange={e => set("title", e.target.value)} onBlur={() => blurCheck("title")} placeholder="e.g. Senior Frontend Developer" />
            <FieldError msg={errors.title} />
          </div>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label}>Department</label>
              <select className={styles.select} value={form.department} onChange={e => set("department", e.target.value)}>
                {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Employment Type</label>
              <select className={styles.select} value={form.employmentType} onChange={e => set("employmentType", e.target.value)}>
                {TYPES.map(t => <option key={t} value={t}>{TYPE_LBL[t]}</option>)}
              </select>
            </div>
          </div>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label}>Work Mode</label>
              <select className={styles.select} value={form.workMode} onChange={e => set("workMode", e.target.value)}>
                {MODES.map(m => <option key={m} value={m}>{MODE_LBL[m]}</option>)}
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Location *</label>
              <input className={`${styles.input} ${errors.location ? styles.inputErr : ""}`} value={form.location} onChange={e => set("location", e.target.value)} onBlur={() => blurCheck("location")} placeholder="City, Country or Remote" />
              <FieldError msg={errors.location} />
            </div>
          </div>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label}>Salary Min ($)</label>
              <input type="number" className={styles.input} value={form.salaryMin} onChange={e => set("salaryMin", e.target.value)} placeholder="e.g. 60000" />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Salary Max ($)</label>
              <input type="number" className={styles.input} value={form.salaryMax} onChange={e => set("salaryMax", e.target.value)} placeholder="e.g. 90000" />
              <FieldError msg={errors.salaryMax} />
            </div>
          </div>
        </div>
      );
      case 2: return (
        <div className={styles.stepContent}>
          <h2 className={styles.stepTitle}>Job Details</h2>
          <div className={styles.field}>
            <label className={styles.label}>Job Description *</label>
            <textarea rows={6} className={`${styles.textarea} ${errors.description ? styles.inputErr : ""}`} value={form.description} onChange={e => set("description", e.target.value)} onBlur={() => blurCheck("description")} placeholder="Describe the role, team, and company…" />
            <FieldError msg={errors.description} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Key Responsibilities (one per line)</label>
            <textarea rows={5} className={styles.textarea} value={form.responsibilities} onChange={e => set("responsibilities", e.target.value)} placeholder="- Lead frontend development&#10;- Collaborate with design team" />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Benefits & Perks</label>
            <textarea rows={3} className={styles.textarea} value={form.benefits} onChange={e => set("benefits", e.target.value)} placeholder="Health insurance, remote-friendly, equity…" />
          </div>
        </div>
      );
      case 3: return (
        <div className={styles.stepContent}>
          <h2 className={styles.stepTitle}>Requirements</h2>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label}>Education Level</label>
              <select className={styles.select} value={form.educationLevel} onChange={e => set("educationLevel", e.target.value)}>
                {EDUS.map(e => <option key={e} value={e}>{EDU_LBL[e]}</option>)}
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Min. Years of Experience</label>
              <input type="number" className={styles.input} min={0} value={form.requiredExperienceYears} onChange={e => set("requiredExperienceYears", e.target.value)} placeholder="e.g. 3" />
            </div>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Required Skills (comma-separated)</label>
            <input className={styles.input} value={form.requiredSkills} onChange={e => set("requiredSkills", e.target.value)} placeholder="React, TypeScript, Node.js" />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Preferred Skills (comma-separated)</label>
            <input className={styles.input} value={form.preferredSkills} onChange={e => set("preferredSkills", e.target.value)} placeholder="GraphQL, AWS, Docker" />
          </div>
        </div>
      );
      case 4: return (
        <div className={styles.stepContent}>
          <h2 className={styles.stepTitle}>Timeline & Settings</h2>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label}>Application Deadline *</label>
              <input type="date" className={`${styles.input} ${errors.applicationDeadline ? styles.inputErr : ""}`} value={form.applicationDeadline} onChange={e => set("applicationDeadline", e.target.value)} onBlur={() => blurCheck("applicationDeadline")} />
              <FieldError msg={errors.applicationDeadline} />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Number of Positions *</label>
              <input type="number" className={`${styles.input} ${errors.numberOfPositions ? styles.inputErr : ""}`} min={1} value={form.numberOfPositions} onChange={e => set("numberOfPositions", e.target.value)} onBlur={() => blurCheck("numberOfPositions")} />
              <FieldError msg={errors.numberOfPositions} />
            </div>
          </div>
          <div className={styles.togglesGrid}>
            {([
              ["requireAssessment",          "Require Assessment",            "Candidates must complete an assessment"],
              ["enableAutomaticFiltering",   "Enable Automatic Filtering",    "Auto-qualify/reject based on thresholds"],
              ["requireCoverLetter",         "Require Cover Letter",          "Applicants must include a cover letter"],
              ["enableBehavioralMonitoring", "Enable Behavioral Monitoring",  "Track tab switches and focus events"],
            ] as [keyof FormData, string, string][]).map(([key, label, sub]) => (
              <label key={key} className={styles.toggleCard}>
                <input type="checkbox" checked={form[key] as boolean} onChange={e => set(key, e.target.checked)} />
                <div><div className={styles.toggleLabel}>{label}</div><div className={styles.toggleSub}>{sub}</div></div>
              </label>
            ))}
          </div>
        </div>
      );
      default: return null;
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link to="/hr/campaigns" className={styles.backLink}><ArrowLeftIcon size={16} /> Back to Campaigns</Link>
        <h1 className={styles.pageTitle}>{isEdit ? "Edit Campaign" : "Create Campaign"}</h1>
      </div>

      {isPublished && (
        <div className={styles.publishedBanner}>
          <strong>This campaign is published.</strong> Published campaigns cannot be edited. Close the campaign first from the campaigns list, then you can make changes.
        </div>
      )}

      {/* Steps */}
      <div className={styles.steps}>
        {STEPS.map(s => (
          <button key={s.n} onClick={() => step > s.n && setStep(s.n)}
            className={`${styles.stepBtn} ${step === s.n ? styles.stepActive : step > s.n ? styles.stepDone : ""}`}>
            <span className={styles.stepNum}>{s.n}</span>
            <span className={styles.stepLabel}>{s.label}</span>
          </button>
        ))}
      </div>

      <div className={styles.formCard}>
        {renderStep()}
        <ServerErrors error={saveErr} />
        <div className={styles.navRow}>
          {step > 1
            ? <button onClick={() => setStep(s => s - 1)} className={styles.backBtn}>← Back</button>
            : <span />}
          {step < 4
            ? <button onClick={() => { if (validateStep(step)) setStep(s => s + 1); }} className={styles.nextBtn}>Continue →</button>
            : (
              <div className={styles.finalBtns}>
                <button onClick={() => handleSave(false)} disabled={saving || isPublished} className={styles.draftBtn}>{saving ? "Saving…" : "Save as Draft"}</button>
                <button onClick={() => handleSave(true)}  disabled={saving || isPublished} className={styles.publishBtn}>{saving ? "Publishing…" : "Publish Campaign"}</button>
              </div>
            )}
        </div>
      </div>
    </div>
  );
}

import { useState, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MailIcon, LockIcon, UserIcon, EyeIcon, EyeOffIcon, CheckCircle2Icon, ArrowLeftIcon, UploadIcon } from "../../../components/Icons";
import { useAuth } from "../../../context/AuthContext";
import { registerCandidate, googleLogin } from "../api/authApi";
import { api } from "../../../services/api";
import { ServerErrors } from "../../../components/ApiStates";
import { ENDPOINTS } from "../../../services/endpoints";
import { useGoogleLogin } from "@react-oauth/google";
import styles from "./CandidateSignup.module.css";

const INTERESTS = ["Frontend Development","Backend Development","Mobile Development","Data Science","UI/UX Design","Cloud/DevOps","Cybersecurity","Project Management"];
const SKILL_LEVELS = ["Beginner","Intermediate","Advanced"];

function getPasswordStrength(p: string) {
  if (!p) return { strength: 0, label: "", color: "" };
  if (p.length < 8) return { strength: 1, label: "Weak", color: styles.strengthWeak };
  const hasUpper = /[A-Z]/.test(p);
  const hasDigit = /[0-9]/.test(p);
  const hasSpecial = /[^A-Za-z0-9]/.test(p);
  if (hasUpper && hasDigit && hasSpecial) return { strength: 3, label: "Strong", color: styles.strengthStrong };
  return { strength: 2, label: "Medium", color: styles.strengthMedium };
}

export default function CandidateSignup() {
  const { login: setAuth } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [form, setForm] = useState({ fullName:"", email:"", password:"", confirmPassword:"", interests:[] as string[], skillLevel:"Intermediate", cv:null as File|null, skills:"", github:"", portfolio:"" });
  const [errors, setErrors] = useState({ fullName:"", email:"", password:"", confirmPassword:"" });
  const [serverError, setServerError] = useState<unknown>(null);

  const upd = (k: string, v: unknown) => setForm(p => ({ ...p, [k]: v }));

  const googleOAuth = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setIsLoading(true);
      setServerError(null);
      try {
        const res = await googleLogin({ idToken: tokenResponse.access_token, role: "Candidate" });
        setAuth(res);
        navigate("/candidate", { replace: true });
      } catch (err) {
        setServerError(err);
      } finally {
        setIsLoading(false);
      }
    },
    onError: () => setServerError(new Error("Google sign-in was cancelled or failed")),
  });

  function validateStep1() {
    const e = { fullName:"", email:"", password:"", confirmPassword:"" };
    if (!form.fullName.trim()) e.fullName = "Full name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Invalid email address";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 8) e.password = "Password must be at least 8 characters";
    else if (!/[A-Z]/.test(form.password)) e.password = "Password must contain at least one uppercase letter";
    else if (!/[0-9]/.test(form.password)) e.password = "Password must contain at least one number";
    else if (!/[^A-Za-z0-9]/.test(form.password)) e.password = "Password must contain at least one special character";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
    setErrors(e);
    return !Object.values(e).some(Boolean);
  }

  function handleContinueStep1() {
    if (!validateStep1()) return;
    setIsLoading(true);
    setTimeout(() => { setIsLoading(false); setStep(2); }, 400);
  }

  function handleContinueStep2() {
    if (form.interests.length === 0) { alert("Please select at least one interest"); return; }
    setStep(3);
  }

  async function handleFinish() {
    setIsLoading(true);
    setServerError(null);
    try {
      const skillsArray = form.skills ? form.skills.split(",").map((s: string) => s.trim()).filter(Boolean) : undefined;
      const res = await registerCandidate({
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        confirmPassword: form.confirmPassword,
        skillLevel: form.skillLevel || undefined,
        skills: skillsArray,
        githubUrl: form.github || undefined,
        portfolioUrl: form.portfolio || undefined,
      }, form.cv || null);
      setAuth(res);
      if (form.cv) {
        const fd = new FormData(); fd.append("file", form.cv);
        try { await api.upload(ENDPOINTS.CANDIDATE.UPLOAD_CV, fd); } catch {}
      }
      navigate("/candidate", { replace: true });
    } catch (err) {
      setServerError(err);
      setStep(1);
    } finally { setIsLoading(false); }
  }

  const toggleInterest = (i: string) => upd("interests", form.interests.includes(i) ? form.interests.filter(x => x !== i) : [...form.interests, i]);
  const ps = getPasswordStrength(form.password);

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Create Candidate Account</h1>
          <p className={styles.subtitle}>Step {step} of 3</p>
        </div>

        {/* Progress dots */}
        <div className={styles.progress}>
          {[1,2,3].map(n => <div key={n} className={`${styles.dot} ${step >= n ? styles.dotActive : ""}`} />)}
        </div>

        <div className={styles.card}>
          {/* ─── Step 1 ─── */}
          {step === 1 && (
            <div className={styles.form}>
              <ServerErrors error={serverError} />
              <div className={styles.field}>
                <label className={styles.label}>Full Name *</label>
                <div className={styles.inputWrap}>
                  <UserIcon size={20} className={styles.inputIcon} />
                  <input type="text" value={form.fullName} onChange={e => { upd("fullName", e.target.value); setErrors(p => ({...p, fullName:""})); }} onBlur={() => { if (!form.fullName.trim()) setErrors(p => ({...p, fullName:"Full name is required"})); }} placeholder="John Smith" className={`${styles.input} ${errors.fullName ? styles.inputErr : ""}`} autoFocus />
                </div>
                {errors.fullName && <p className={styles.errMsg}>{errors.fullName}</p>}
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Email *</label>
                <div className={styles.inputWrap}>
                  <MailIcon size={20} className={styles.inputIcon} />
                  <input type="email" value={form.email} onChange={e => { upd("email", e.target.value); setErrors(p => ({...p, email:""})); }} onBlur={() => { if (!form.email.trim()) setErrors(p => ({...p, email:"Email is required"})); else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) setErrors(p => ({...p, email:"Invalid email address"})); }} placeholder="you@example.com" className={`${styles.input} ${errors.email ? styles.inputErr : ""}`} />
                </div>
                {errors.email && <p className={styles.errMsg}>{errors.email}</p>}
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Password *</label>
                <div className={styles.inputWrap}>
                  <LockIcon size={20} className={styles.inputIcon} />
                  <input type={showPassword ? "text" : "password"} value={form.password} onChange={e => { upd("password", e.target.value); setErrors(p => ({...p, password:""})); }} onBlur={() => { if (!form.password) setErrors(p => ({...p, password:"Password is required"})); else if (form.password.length < 8) setErrors(p => ({...p, password:"At least 8 characters"})); else if (!/[A-Z]/.test(form.password)) setErrors(p => ({...p, password:"Needs an uppercase letter"})); else if (!/[0-9]/.test(form.password)) setErrors(p => ({...p, password:"Needs a number"})); else if (!/[^A-Za-z0-9]/.test(form.password)) setErrors(p => ({...p, password:"Needs a special character"})); }} placeholder="Create password" className={`${styles.input} ${styles.inputPr} ${errors.password ? styles.inputErr : ""}`} />
                  <button type="button" className={styles.eyeBtn} onClick={() => setShowPassword(p => !p)}>{showPassword ? <EyeOffIcon size={20}/> : <EyeIcon size={20}/>}</button>
                </div>
                {errors.password && <p className={styles.errMsg}>{errors.password}</p>}
                {form.password && ps.strength > 0 && (
                  <div className={styles.strengthRow}>
                    <div className={styles.strengthBar}><div className={`${styles.strengthFill} ${ps.color}`} /></div>
                    <span className={styles.strengthLabel}>{ps.label}</span>
                  </div>
                )}
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Confirm Password *</label>
                <div className={styles.inputWrap}>
                  <LockIcon size={20} className={styles.inputIcon} />
                  <input type={showConfirmPassword ? "text" : "password"} value={form.confirmPassword} onChange={e => { upd("confirmPassword", e.target.value); setErrors(p => ({...p, confirmPassword:""})); }} onBlur={() => { if (form.password !== form.confirmPassword) setErrors(p => ({...p, confirmPassword:"Passwords do not match"})); }} placeholder="Confirm password" className={`${styles.input} ${styles.inputPr} ${errors.confirmPassword ? styles.inputErr : ""}`} />
                  <button type="button" className={styles.eyeBtn} onClick={() => setShowConfirmPassword(p => !p)}>{showConfirmPassword ? <EyeOffIcon size={20}/> : <EyeIcon size={20}/>}</button>
                </div>
                {errors.confirmPassword && <p className={styles.errMsg}>{errors.confirmPassword}</p>}
              </div>

              <button onClick={handleContinueStep1} disabled={isLoading} className={styles.primaryBtn}>
                {isLoading ? "Processing..." : "Continue"}
              </button>

              <div className={styles.divider}><div className={styles.dividerLine}/><span className={styles.dividerText}>Or continue with</span><div className={styles.dividerLine}/></div>
              <button type="button" onClick={() => googleOAuth()} disabled={isLoading} className={styles.googleBtn}>
                <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                <span>Continue with Google</span>
              </button>
              <div className={styles.signinRow}><span>Already have an account? </span><Link to="/login">Sign in</Link></div>
            </div>
          )}

          {/* ─── Step 2 ─── */}
          {step === 2 && (
            <div className={styles.form}>
              <div><h2 className={styles.stepTitle}>Select Your Interests</h2><p className={styles.stepSub}>Choose the areas you're interested in (at least one)</p></div>
              <div className={styles.interestGrid}>
                {INTERESTS.map(i => (
                  <button key={i} onClick={() => toggleInterest(i)} className={`${styles.interestBtn} ${form.interests.includes(i) ? styles.interestActive : ""}`}>
                    <span>{i}</span>
                    {form.interests.includes(i) && <CheckCircle2Icon size={20} className={styles.checkIcon} />}
                  </button>
                ))}
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Skill Level (Optional)</label>
                <div className={styles.levelGrid}>
                  {SKILL_LEVELS.map(l => (
                    <button key={l} onClick={() => upd("skillLevel", l)} className={`${styles.levelBtn} ${form.skillLevel === l ? styles.levelActive : ""}`}>{l}</button>
                  ))}
                </div>
              </div>
              <div className={styles.btnRow}>
                <button onClick={() => setStep(1)} className={styles.secondaryBtn}><ArrowLeftIcon size={16}/> Back</button>
                <button onClick={handleContinueStep2} className={styles.primaryBtnFlex}>Continue</button>
              </div>
            </div>
          )}

          {/* ─── Step 3 ─── */}
          {step === 3 && (
            <div className={styles.form}>
              <div><h2 className={styles.stepTitle}>Complete Your Profile</h2><p className={styles.stepSub}>Add more details to stand out (all optional)</p></div>
              <div className={styles.field}>
                <label className={styles.label}>Upload CV</label>
                <label className={styles.uploadArea}>
                  <UploadIcon size={32} className={styles.uploadIcon} />
                  <p className={styles.uploadText}>Click to upload or drag and drop</p>
                  <input type="file" accept=".pdf,.doc,.docx" onChange={(e: ChangeEvent<HTMLInputElement>) => upd("cv", e.target.files?.[0] ?? null)} className={styles.fileInput} />
                  {form.cv && <p className={styles.fileName}>{form.cv.name}</p>}
                </label>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Skills (comma-separated)</label>
                <input type="text" value={form.skills} onChange={e => upd("skills", e.target.value)} placeholder="React, TypeScript, Node.js" className={styles.inputPlain} />
              </div>
              <div className={styles.twoCol}>
                <div className={styles.field}>
                  <label className={styles.label}>GitHub URL</label>
                  <input type="url" value={form.github} onChange={e => upd("github", e.target.value)} placeholder="https://github.com/username" className={styles.inputPlain} />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Portfolio URL</label>
                  <input type="url" value={form.portfolio} onChange={e => upd("portfolio", e.target.value)} placeholder="https://yourportfolio.com" className={styles.inputPlain} />
                </div>
              </div>
              <div className={styles.btnRow}>
                <button onClick={() => setStep(2)} className={styles.secondaryBtn}><ArrowLeftIcon size={16}/> Back</button>
                <button onClick={handleFinish} className={styles.secondaryBtn}>Skip</button>
                <button onClick={handleFinish} disabled={isLoading} className={styles.primaryBtnFlex}>{isLoading ? "Creating Account..." : "Finish"}</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

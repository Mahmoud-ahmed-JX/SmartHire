import { useState, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MailIcon, LockIcon, UserIcon, EyeIcon, EyeOffIcon, GlobeIcon, FileTextIcon, UploadIcon, ArrowLeftIcon } from "../../../components/Icons";
import { useAuth } from "../../../context/AuthContext";
import GoogleAuthButton from "../../../app/components/GoogleAuthButton";
import { googleLogin, registerCompany } from "../api/authApi";
import { api } from "../../../services/api";
import { ServerErrors } from "../../../components/ApiStates";
import { ENDPOINTS } from "../../../services/endpoints";
import styles from "./CompanySignup.module.css";

const INDUSTRIES = ["Technology","Finance","Healthcare","Education","Retail","Manufacturing","Consulting","Media & Entertainment","Real Estate","Other"];
const COMPANY_SIZES = ["1-10 employees","11-50 employees","51-200 employees","201-500 employees","501-1000 employees","1000+ employees"];

function getPasswordStrength(p: string) {
  if (!p) return { strength: 0, label: "", color: "" };
  if (p.length < 8) return { strength: 1, label: "Weak", color: styles.strengthWeak };
  const hasUpper = /[A-Z]/.test(p);
  const hasDigit = /[0-9]/.test(p);
  const hasSpecial = /[^A-Za-z0-9]/.test(p);
  if (hasUpper && hasDigit && hasSpecial) return { strength: 3, label: "Strong", color: styles.strengthStrong };
  return { strength: 2, label: "Medium", color: styles.strengthMedium };
}

export default function CompanySignup() {
  const { login: setAuth } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<unknown>(null);
  const [googleIdToken, setGoogleIdToken] = useState<string | null>(null);

  const [form, setForm] = useState({ fullName:"", workEmail:"", password:"", confirmPassword:"", companyName:"", industry:"", companySize:"", website:"", description:"", logo:null as File|null });
  const [errors, setErrors] = useState({ fullName:"", workEmail:"", password:"", confirmPassword:"", companyName:"", industry:"", companySize:"" });

  const upd = (k: string, v: unknown) => setForm(p => ({ ...p, [k]: v }));

  function validateStep1() {
    const e = { fullName:"", workEmail:"", password:"", confirmPassword:"" };
    if (!form.fullName.trim()) e.fullName = "Full name is required";
    if (!form.workEmail.trim()) e.workEmail = "Work email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.workEmail)) e.workEmail = "Invalid email address";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 8) e.password = "Password must be at least 8 characters";
    else if (!/[A-Z]/.test(form.password)) e.password = "Password must contain at least one uppercase letter";
    else if (!/[0-9]/.test(form.password)) e.password = "Password must contain at least one number";
    else if (!/[^A-Za-z0-9]/.test(form.password)) e.password = "Password must contain at least one special character";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
    setErrors(prev => ({ ...prev, ...e }));
    return !Object.values(e).some(Boolean);
  }

  function handleContinueStep1() {
    if (!validateStep1()) return;
    setGoogleIdToken(null);
    setServerError(null);
    setIsLoading(true);
    setTimeout(() => { setIsLoading(false); setStep(2); }, 400);
  }

  function validateCompanyDetails() {
    const step2Errors = { companyName:"", industry:"", companySize:"" };
    if (!form.companyName.trim()) step2Errors.companyName = "Company name is required";
    if (!form.industry) step2Errors.industry = "Please select an industry";
    if (!form.companySize) step2Errors.companySize = "Please select company size";
    setErrors(p => ({...p, ...step2Errors}));
    return !Object.values(step2Errors).some(Boolean);
  }

  async function uploadLogoIfSelected() {
    if (!form.logo) return;
    const fd = new FormData();
    fd.append("file", form.logo);
    try { await api.upload(ENDPOINTS.HR.UPLOAD_LOGO, fd); } catch {}
  }

  async function handleGoogleCredential(idToken: string) {
    setGoogleIdToken(idToken);
    setServerError(null);
    setErrors(p => ({...p, fullName:"", workEmail:"", password:"", confirmPassword:""}));
    setStep(2);
  }

  async function handleFinish() {
    if (!validateCompanyDetails()) return;
    setIsLoading(true);
    setServerError(null);
    try {
      const res = await registerCompany({ fullName: form.fullName, email: form.workEmail, password: form.password, confirmPassword: form.confirmPassword, companyName: form.companyName, industry: form.industry, companySize: form.companySize, website: form.website || undefined, description: form.description || undefined }, form.logo || null);
      setAuth(res);
      await uploadLogoIfSelected();
      navigate("/hr", { replace: true });
    } catch (err) {
      setServerError(err);
      setStep(1);
    } finally { setIsLoading(false); }
  }

  async function handleGoogleFinish() {
    if (!googleIdToken) {
      setServerError(new Error("Please continue with Google before completing setup."));
      setStep(1);
      return;
    }
    if (!validateCompanyDetails()) return;
    setIsLoading(true);
    setServerError(null);
    try {
      const res = await googleLogin({
        idToken: googleIdToken,
        role: "HR",
        companyName: form.companyName,
        industry: form.industry,
        companySize: form.companySize,
        website: form.website || undefined,
        description: form.description || undefined,
      });
      setAuth(res);
      await uploadLogoIfSelected();
      navigate("/hr", { replace: true });
    } catch (err) {
      setServerError(err);
    } finally { setIsLoading(false); }
  }

  function handleBackToAccountStep() {
    setGoogleIdToken(null);
    setServerError(null);
    setStep(1);
  }

  const ps = getPasswordStrength(form.password);

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Create Company Account</h1>
          <p className={styles.subtitle}>Step {step} of 2</p>
        </div>

        {/* Progress bar */}
        <div className={styles.progressBar}>
          <div className={`${styles.progressSeg} ${step >= 1 ? styles.progressActive : ""}`} />
          <div className={`${styles.progressSeg} ${step >= 2 ? styles.progressActive : ""}`} />
        </div>

        <div className={styles.card}>
          {/* ─── Step 1 ─── */}
          {step === 1 && (
            <div className={styles.form}>
              <div><h2 className={styles.stepTitle}>Account Information</h2><p className={styles.stepSub}>Create your HR account</p></div>
              <ServerErrors error={serverError} />

              <div className={styles.field}>
                <label className={styles.label}>Full Name *</label>
                <div className={styles.inputWrap}><UserIcon size={20} className={styles.inputIcon} /><input type="text" value={form.fullName} onChange={e => { upd("fullName", e.target.value); setErrors(p => ({...p, fullName:""})); }} onBlur={() => { if (!form.fullName.trim()) setErrors(p => ({...p, fullName:"Full name is required"})); }} placeholder="Jane Smith" className={`${styles.input} ${errors.fullName ? styles.inputErr : ""}`} autoFocus /></div>
                {errors.fullName && <p className={styles.errMsg}>{errors.fullName}</p>}
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Work Email *</label>
                <div className={styles.inputWrap}><MailIcon size={20} className={styles.inputIcon} /><input type="email" value={form.workEmail} onChange={e => { upd("workEmail", e.target.value); setErrors(p => ({...p, workEmail:""})); }} onBlur={() => { if (!form.workEmail.trim()) setErrors(p => ({...p, workEmail:"Work email is required"})); else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.workEmail)) setErrors(p => ({...p, workEmail:"Invalid email address"})); }} placeholder="you@company.com" className={`${styles.input} ${errors.workEmail ? styles.inputErr : ""}`} /></div>
                {errors.workEmail && <p className={styles.errMsg}>{errors.workEmail}</p>}
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Password *</label>
                <div className={styles.inputWrap}><LockIcon size={20} className={styles.inputIcon} /><input type={showPassword ? "text" : "password"} value={form.password} onChange={e => { upd("password", e.target.value); setErrors(p => ({...p, password:""})); }} onBlur={() => { if (!form.password) setErrors(p => ({...p, password:"Password is required"})); else if (form.password.length < 8) setErrors(p => ({...p, password:"At least 8 characters"})); else if (!/[A-Z]/.test(form.password)) setErrors(p => ({...p, password:"Needs an uppercase letter"})); else if (!/[0-9]/.test(form.password)) setErrors(p => ({...p, password:"Needs a number"})); else if (!/[^A-Za-z0-9]/.test(form.password)) setErrors(p => ({...p, password:"Needs a special character"})); }} placeholder="Create password" className={`${styles.input} ${styles.inputPr} ${errors.password ? styles.inputErr : ""}`} />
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
                <div className={styles.inputWrap}><LockIcon size={20} className={styles.inputIcon} /><input type={showConfirmPassword ? "text" : "password"} value={form.confirmPassword} onChange={e => { upd("confirmPassword", e.target.value); setErrors(p => ({...p, confirmPassword:""})); }} onBlur={() => { if (form.password !== form.confirmPassword) setErrors(p => ({...p, confirmPassword:"Passwords do not match"})); }} placeholder="Confirm password" className={`${styles.input} ${styles.inputPr} ${errors.confirmPassword ? styles.inputErr : ""}`} />
                  <button type="button" className={styles.eyeBtn} onClick={() => setShowConfirmPassword(p => !p)}>{showConfirmPassword ? <EyeOffIcon size={20}/> : <EyeIcon size={20}/>}</button>
                </div>
                {errors.confirmPassword && <p className={styles.errMsg}>{errors.confirmPassword}</p>}
              </div>
              <button onClick={handleContinueStep1} disabled={isLoading} className={styles.primaryBtn}>{isLoading ? "Processing..." : "Continue"}</button>
              <div className={styles.divider}><div className={styles.dividerLine}/><span className={styles.dividerText}>Or continue with</span><div className={styles.dividerLine}/></div>
              <GoogleAuthButton
                role="HR"
                disabled={isLoading}
                disabledText="Sign up with Google"
                buttonClassName={styles.googleBtn}
                onCredential={handleGoogleCredential}
                onError={(err) => setServerError(err)}
              />
              <div className={styles.signinRow}><span>Already have an account? </span><Link to="/login">Sign in</Link></div>
            </div>
          )}

          {/* ─── Step 2 ─── */}
          {step === 2 && (
            <div className={styles.form}>
              <ServerErrors error={serverError} />
              <div className={styles.field}>
                <label className={styles.label}>Company Name <span className={styles.required}>*</span></label>
                <input type="text" value={form.companyName} onChange={e => { upd("companyName", e.target.value); setErrors(p => ({...p, companyName:""})); }} placeholder="Acme Corp" className={`${styles.inputPlain} ${errors.companyName ? styles.inputErr : ""}`} />
                {errors.companyName && <p className={styles.errMsg}>{errors.companyName}</p>}
              </div>
              <div className={styles.twoCol}>
                <div className={styles.field}>
                  <label className={styles.label}>Industry <span className={styles.required}>*</span></label>
                  <select value={form.industry} onChange={e => { upd("industry", e.target.value); setErrors(p => ({...p, industry:""})); }} className={`${styles.select} ${errors.industry ? styles.inputErr : ""}`}>
                    <option value="">Select industry</option>
                    {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                  </select>
                  {errors.industry && <p className={styles.errMsg}>{errors.industry}</p>}
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Company Size <span className={styles.required}>*</span></label>
                  <select value={form.companySize} onChange={e => { upd("companySize", e.target.value); setErrors(p => ({...p, companySize:""})); }} className={`${styles.select} ${errors.companySize ? styles.inputErr : ""}`}>
                    <option value="">Select size</option>
                    {COMPANY_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  {errors.companySize && <p className={styles.errMsg}>{errors.companySize}</p>}
                </div>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Website (Optional)</label>
                <div className={styles.inputWrap}><GlobeIcon size={20} className={styles.inputIcon} /><input type="url" value={form.website} onChange={e => upd("website", e.target.value)} placeholder="https://yourcompany.com" className={styles.input} /></div>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Company Description (Optional)</label>
                <div className={styles.textareaWrap}><FileTextIcon size={20} className={styles.textareaIcon} /><textarea value={form.description} onChange={e => upd("description", e.target.value)} placeholder="Briefly describe your company..." rows={4} className={styles.textarea} /></div>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Company Logo (Optional)</label>
                <label className={styles.uploadArea}>
                  <UploadIcon size={32} className={styles.uploadIcon} />
                  <p className={styles.uploadText}>Upload your company logo</p>
                  <input type="file" accept="image/*" onChange={(e: ChangeEvent<HTMLInputElement>) => upd("logo", e.target.files?.[0] ?? null)} className={styles.fileInput} />
                  {form.logo && <p className={styles.fileName}>{form.logo.name}</p>}
                </label>
              </div>
              <div className={styles.btnRow}>
                <button onClick={handleBackToAccountStep} className={styles.secondaryBtn}><ArrowLeftIcon size={16}/> Back</button>
                <button onClick={googleIdToken ? handleGoogleFinish : handleFinish} disabled={isLoading} className={styles.primaryBtnFlex}>
                  {isLoading ? "Creating Account..." : googleIdToken ? "Complete Setup with Google" : "Complete Setup"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

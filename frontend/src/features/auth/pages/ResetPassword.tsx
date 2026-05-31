import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { LockIcon, CheckCircle2Icon } from "../../../components/Icons";
import { resetPassword } from "../api/authApi";
import styles from "./ResetPassword.module.css";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const email = searchParams.get("email") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (password !== confirmPassword) { setError("Passwords do not match"); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters"); return; }
    setIsLoading(true);
    setError("");
    try {
      await resetPassword({ token, email, newPassword: password, confirmPassword });
      setIsSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reset password");
    } finally { setIsLoading(false); }
  }

  if (isSubmitted) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <div className={styles.card}>
            <div className={styles.successIcon}><CheckCircle2Icon size={32} className={styles.checkIcon} /></div>
            <h1 className={styles.successTitle}>Password Reset Successful!</h1>
            <p className={styles.successText}>Your password has been successfully reset. You can now sign in with your new password.</p>
            <button onClick={() => navigate("/login")} className={styles.submitBtn}>Continue to Login</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Create New Password</h1>
          <p className={styles.subtitle}>Enter your new password below</p>
        </div>
        <div className={styles.card}>
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label className={styles.label}>New Password</label>
              <div className={styles.inputWrap}>
                <LockIcon size={20} className={styles.inputIcon} />
                <input type="password" value={password} onChange={e => { setPassword(e.target.value); setError(""); }} placeholder="Enter new password" required className={styles.input} autoFocus />
              </div>
              <p className={styles.hint}>Must be at least 8 characters</p>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Confirm New Password</label>
              <div className={styles.inputWrap}>
                <LockIcon size={20} className={styles.inputIcon} />
                <input type="password" value={confirmPassword} onChange={e => { setConfirmPassword(e.target.value); setError(""); }} placeholder="Confirm new password" required className={styles.input} />
              </div>
            </div>
            {error && <p className={styles.errMsg}>{error}</p>}
            <button type="submit" disabled={isLoading} className={styles.submitBtn}>{isLoading ? "Updating..." : "Reset Password"}</button>
          </form>
          <div className={styles.dividerSection}>
            <Link to="/login" className={styles.backLink}>Back to Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

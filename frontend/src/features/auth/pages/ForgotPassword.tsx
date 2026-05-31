import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { MailIcon, ArrowLeftIcon, CheckCircle2Icon } from "../../../components/Icons";
import { forgotPassword } from "../api/authApi";
import styles from "./ForgotPassword.module.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email) return;
    setIsLoading(true);
    try { await forgotPassword({ email }); } catch {}
    setIsSubmitted(true);
    setIsLoading(false);
  }

  if (isSubmitted) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <div className={styles.card}>
            <div className={styles.successIcon}><CheckCircle2Icon size={32} className={styles.checkIcon} /></div>
            <h1 className={styles.successTitle}>Check Your Email</h1>
            <p className={styles.successText}>We've sent a password reset link to <strong>{email}</strong></p>
            <p className={styles.successHint}>Click the link in the email to reset your password. If you don't see the email, check your spam folder.</p>
            <Link to="/login" className={styles.backBtn}>Back to Login</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Reset Password</h1>
          <p className={styles.subtitle}>Enter your email to receive a reset link</p>
        </div>
        <div className={styles.card}>
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label className={styles.label}>Email Address</label>
              <div className={styles.inputWrap}>
                <MailIcon size={20} className={styles.inputIcon} />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" required className={styles.input} autoFocus />
              </div>
            </div>
            <button type="submit" disabled={isLoading} className={styles.submitBtn}>{isLoading ? "Sending..." : "Send Reset Link"}</button>
          </form>
          <div className={styles.dividerSection}>
            <Link to="/login" className={styles.backLink}><ArrowLeftIcon size={16} /> Back to Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

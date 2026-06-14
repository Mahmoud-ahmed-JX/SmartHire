import { useState, type FormEvent } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { MailIcon, LockIcon, EyeIcon, EyeOffIcon } from "../../../components/Icons";
import { useAuth } from "../../../context/AuthContext";
import GoogleAuthButton from "../../../app/components/GoogleAuthButton";
import { login } from "../api/authApi";
import { ROLE_HOME } from "../../../constants";
import styles from "./LoginPage.module.css";

export default function LoginPage() {
  const { login: setAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email || !password) { setError("Please enter email and password"); return; }
    setIsLoading(true);
    setError("");
    try {
      const res = await login({ email, password });
      setAuth(res);
      const from = (location.state as { from?: { pathname: string } })?.from?.pathname;
      navigate(from ?? ROLE_HOME[res.user.role], { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.logo}>SmartHire</h1>
          <p className={styles.subtitle}>Sign in to your account</p>
        </div>

        <div className={styles.card}>
          <form onSubmit={handleSubmit} className={styles.form} noValidate>
            <div className={styles.field}>
              <label className={styles.label}>Email</label>
              <div className={styles.inputWrap}>
                <MailIcon size={20} className={styles.inputIcon} />
                <input
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError(""); }}
                  placeholder="you@company.com"
                  className={styles.input}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Password</label>
              <div className={styles.inputWrap}>
                <LockIcon size={20} className={styles.inputIcon} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(""); }}
                  placeholder="Enter password"
                  className={`${styles.input} ${styles.inputPr}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(p => !p)}
                  className={styles.eyeBtn}
                >
                  {showPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                </button>
              </div>
            </div>

            <div className={styles.rememberRow}>
              <label className={styles.checkLabel}>
                <input type="checkbox" className={styles.checkbox} />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password" className={styles.forgotLink}>Forgot password?</Link>
            </div>

            {error && <div className={styles.error} role="alert">{error}</div>}

            <button type="submit" disabled={isLoading} className={styles.submitBtn}>
              {isLoading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className={styles.divider}>
            <div className={styles.dividerLine} />
            <span className={styles.dividerText}>Or continue with</span>
            <div className={styles.dividerLine} />
          </div>

          <GoogleAuthButton
            disabled={isLoading}
            text="continue_with"
            buttonClassName={styles.googleBtn}
            onError={(err) => setError(err.message)}
          />

          <div className={styles.signupRow}>
            <span>Don't have an account? </span>
            <Link to="/register">Sign up</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

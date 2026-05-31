import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import styles from "./AuthLayout.module.css";

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className={styles.page}>
      {/* Left branding panel */}
      <div className={styles.brand}>
        <div className={styles.brandContent}>
          <div className={styles.logo}>
            <span className={styles.logoMark}>S</span>
            <span className={styles.logoText}>SmartHire</span>
          </div>
          <h2 className={styles.brandHeading}>
            Hire smarter.<br />Grow faster.
          </h2>
          <p className={styles.brandSub}>
            The dual-platform system that connects the right candidates
            with the right opportunities — powered by intelligent assessments.
          </p>
          <div className={styles.features}>
            <div className={styles.featureItem}>✦ AI-powered assessments</div>
            <div className={styles.featureItem}>✦ Anti-cheat protection</div>
            <div className={styles.featureItem}>✦ Candidate skill analysis</div>
            <div className={styles.featureItem}>✦ Automated shortlisting</div>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className={styles.formPanel}>
        <div className={styles.formCard}>
          <Link to="/" className={styles.backHome}>← Back to home</Link>
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          <div className={styles.formBody}>{children}</div>
        </div>
      </div>
    </div>
  );
}

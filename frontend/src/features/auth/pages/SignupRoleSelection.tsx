import { Link, useNavigate } from "react-router-dom";
import { UsersIcon, Building2Icon, ArrowRightIcon } from "../../../components/Icons";
import styles from "./SignupRoleSelection.module.css";

export default function SignupRoleSelection() {
  const navigate = useNavigate();
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Join SmartHire</h1>
          <p className={styles.subtitle}>Choose how you want to get started</p>
        </div>

        <div className={styles.grid}>
          <button className={styles.card} onClick={() => navigate("/signup/candidate")}>
            <div className={`${styles.iconWrap} ${styles.iconBlue}`}>
              <UsersIcon size={32} className={styles.iconInner} />
            </div>
            <h2 className={styles.cardTitle}>I'm a Candidate</h2>
            <p className={styles.cardDesc}>
              Find your dream job, take assessments, track applications, and get personalized recommendations.
            </p>
            <div className={styles.cardLink}>
              <span>Get Started</span>
              <ArrowRightIcon size={20} />
            </div>
          </button>

          <button className={styles.cardIndigo} onClick={() => navigate("/signup/company")}>
            <div className={`${styles.iconWrap} ${styles.iconIndigo}`}>
              <Building2Icon size={32} className={styles.iconInnerIndigo} />
            </div>
            <h2 className={styles.cardTitle}>I'm a Company / HR</h2>
            <p className={styles.cardDesc}>
              Post jobs, create assessments, manage candidates, and hire the best talent with AI-powered insights.
            </p>
            <div className={styles.cardLinkIndigo}>
              <span>Get Started</span>
              <ArrowRightIcon size={20} />
            </div>
          </button>
        </div>

        <div className={styles.signin}>
          <span>Already have an account? </span>
          <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}

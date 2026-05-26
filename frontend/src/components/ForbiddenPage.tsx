import { Link, useNavigate } from "react-router-dom";
import { ShieldCheckIcon, ArrowLeftIcon, HomeIcon } from "./Icons";
import { useAuth } from "../context/AuthContext";
import styles from "./ForbiddenPage.module.css";

export default function ForbiddenPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const home = user?.role === "HR" ? "/hr" : user?.role === "Candidate" ? "/candidate" : "/";

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.iconWrap}>
          <ShieldCheckIcon size={48} className={styles.icon} />
        </div>
        <div className={styles.code}>403</div>
        <h1 className={styles.title}>Access Forbidden</h1>
        <p className={styles.desc}>
          You don't have permission to access this page.
          {user?.role && ` This area is not available for ${user.role} accounts.`}
        </p>
        <div className={styles.actions}>
          <button onClick={() => navigate(-1)} className={styles.backBtn}>
            <ArrowLeftIcon size={16} /> Go Back
          </button>
          <Link to={home} className={styles.homeBtn}>
            <HomeIcon size={16} /> Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

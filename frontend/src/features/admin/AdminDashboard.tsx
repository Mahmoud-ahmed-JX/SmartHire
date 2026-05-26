import { Link } from "react-router-dom";
import { FileTextIcon } from "../../components/Icons";
import styles from "./AdminDashboard.module.css";

/**
 * AdminDashboard — Platform admin.
 *
 * Per backend README: "Admin frontend UI is intentionally deferred —
 * admin operations are performed via Swagger or Postman."
 *
 * The ONLY admin-specific backend endpoint set is:
 *   /api/admin/practice-assessments  (full CRUD + publish/archive)
 *
 * There is no /admin/stats endpoint in the backend.
 * Stats would require a dedicated AdminService + AdminController which is not implemented.
 */
export default function AdminDashboard() {
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Admin Dashboard</h1>
        <p className={styles.sub}>Platform-level management for SmartHire</p>
      </div>

      <div className={styles.quickLinks}>
        <h2 className={styles.quickTitle}>Admin Functions</h2>
        <div className={styles.linkGrid}>
          <Link to="/admin/practice-assessments" className={styles.quickCard}>
            <FileTextIcon size={24} />
            <div>
              <strong>Practice Assessments</strong>
              <p style={{ fontSize:"0.85rem", color:"var(--zinc-500)", marginTop:"0.25rem" }}>
                Create and manage platform-wide practice assessments for candidates.
              </p>
            </div>
          </Link>
        </div>
      </div>

      <div style={{ marginTop:"2rem", padding:"1rem", background:"var(--zinc-50)", borderRadius:"var(--radius-md)", color:"var(--zinc-500)", fontSize:"var(--text-sm)" }}>
        ℹ️ Additional admin statistics and user management are available via the 
        <strong> Swagger UI</strong> at <code>http://localhost:5213/swagger</code>.
      </div>
    </div>
  );
}

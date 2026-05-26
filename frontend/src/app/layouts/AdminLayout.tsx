import { useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboardIcon, FileTextIcon, LogOutIcon, MenuIcon, XIcon, ShieldCheckIcon } from "../../components/Icons";
import { useAuth } from "../../context/AuthContext";
import { logoutApi } from "../../features/auth/api/authApi";
import ErrorBoundary from "../../components/ErrorBoundary";
import styles from "./AdminLayout.module.css";

const NAV = [
  { name: "Overview",           href: "/admin",                    Icon: LayoutDashboardIcon },
  { name: "Practice Assessments",href: "/admin/practice-assessments",Icon: FileTextIcon       },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout: clearAuth } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleSignOut() {
    await logoutApi();
    clearAuth();
    navigate("/login");
  }

  return (
    <div className={styles.layout}>
      {/* Mobile header */}
      <div className={styles.mobileHeader}>
        <button onClick={() => setMobileOpen(o => !o)} className={styles.menuBtn}>
          {mobileOpen ? <XIcon size={22} /> : <MenuIcon size={22} />}
        </button>
        <div className={styles.brand}>
          <ShieldCheckIcon size={18} className={styles.brandIcon} />
          <span className={styles.brandName}>SmartHire Admin</span>
        </div>
      </div>

      {mobileOpen && <div className={styles.overlay} onClick={() => setMobileOpen(false)} />}

      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${mobileOpen ? styles.sidebarOpen : ""}`}>
        <div className={styles.sidebarHeader}>
          <ShieldCheckIcon size={20} className={styles.sidebarIcon} />
          <div>
            <div className={styles.sidebarTitle}>SmartHire</div>
            <div className={styles.sidebarSub}>Admin Panel</div>
          </div>
        </div>

        <nav className={styles.nav}>
          {NAV.map(({ name, href, Icon }) => {
            const active = href === "/admin" ? location.pathname === "/admin" : location.pathname.startsWith(href);
            return (
              <Link key={href} to={href} onClick={() => setMobileOpen(false)}
                className={`${styles.navItem} ${active ? styles.navItemActive : ""}`}>
                <Icon size={20} />
                <span>{name}</span>
              </Link>
            );
          })}
        </nav>

        <button onClick={handleSignOut} className={styles.signOutBtn}>
          <LogOutIcon size={20} /> Sign Out
        </button>
      </aside>

      {/* Main content */}
      <main className={styles.content}>
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
    </div>
  );
}

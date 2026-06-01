import { useState, useEffect } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboardIcon, UserIcon, BriefcaseIcon, TargetIcon, TrendingUpIcon, BookOpenIcon, HistoryIcon, SettingsIcon, LogOutIcon, MenuIcon, XIcon, BellIcon, FileCheckIcon, BookmarkIcon } from "../../../components/Icons";
import { useAuth } from "../../../context/AuthContext";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import type { Notification } from "../../../types";
import { logoutApi } from "../../../features/auth/api/authApi";
import ErrorBoundary from "../../../components/ErrorBoundary";
import styles from "../../layouts/CandidateLayout.module.css";

const NAV = [
  { name: "Dashboard",       href: "/candidate",                 Icon: LayoutDashboardIcon },
  { name: "Browse Jobs",     href: "/candidate/jobs",            Icon: BriefcaseIcon },
  { name: "Saved Jobs",      href: "/candidate/jobs/saved",      Icon: BookmarkIcon  },
  { name: "My Applications", href: "/candidate/applications",    Icon: FileCheckIcon },
  { name: "Practice Mode",   href: "/candidate/practice",        Icon: TargetIcon },
  { name: "Readiness Score", href: "/candidate/readiness",       Icon: TrendingUpIcon },
  { name: "Skill Gaps",      href: "/candidate/skill-gaps",      Icon: BookOpenIcon },
  { name: "Recommendations", href: "/candidate/recommendations",  Icon: BookOpenIcon },
  { name: "Progress",        href: "/candidate/progress",         Icon: HistoryIcon },
  { name: "Notifications",   href: "/candidate/notifications",    Icon: BellIcon    },
  { name: "Profile",         href: "/candidate/profile",          Icon: UserIcon    },
  { name: "Settings",        href: "/candidate/settings",         Icon: SettingsIcon },
];

export default function CandidateLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout: clearAuth } = useAuth();
  const [notifications, setNotifications]     = useState<Notification[]>([]);
  const [mobileOpen, setMobileOpen]           = useState(false);
  const [showNotifs, setShowNotifs]           = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const unread = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    const fetchNotifs = () => api.get<{ items: Notification[] }>(ENDPOINTS.NOTIFICATIONS.LIST)
      .then(r => setNotifications(r.items ?? []))
      .catch(() => {});
    fetchNotifs();
    const id = setInterval(fetchNotifs, 60_000);
    return () => clearInterval(id);
  }, []);

  async function markRead(id: string) { await api.put(ENDPOINTS.NOTIFICATIONS.READ(id)).catch(() => {}); setNotifications(p => p.map(n => n.id === id ? { ...n, isRead: true } : n)); }
  async function markAllRead() { await api.put(ENDPOINTS.NOTIFICATIONS.READ_ALL).catch(() => {}); setNotifications(p => p.map(n => ({ ...n, isRead: true }))); }

  function getNotifRoute(n: Notification): string | null {
    const t = (n.type ?? "").toLowerCase();
    if (t === "assessmentresultready" && n.relatedEntityId)
      return `/candidate/results/${n.relatedEntityId}`;
    if (t === "assessmentinvitation" || t === "assessmentreminder")
      return "/candidate/applications";
    if (t === "applicationsubmitted" || t === "applicationstatuschanged")
      return "/candidate/applications";
    if (t === "campaignpublished")
      return "/candidate/jobs";
    return null;
  }

  async function handleNotifClick(n: Notification) {
    if (!n.isRead) await markRead(n.id);
    const route = getNotifRoute(n);
    setShowNotifs(false);
    if (route) navigate(route);
  }

  async function handleSignOut() {
    setShowLogoutConfirm(false);
    await logoutApi();
    clearAuth();
    navigate("/login");
  }

  return (
    <div className={styles.layout}>
      {/* Mobile header */}
      <div className={styles.mobileHeader}>
        <div className={styles.mobileHeaderLeft}>
          <button onClick={() => setMobileOpen(o => !o)} className={styles.iconBtn}>
            {mobileOpen ? <XIcon size={24} /> : <MenuIcon size={24} />}
          </button>
          <div className={styles.mobileBrand}>
            <h1 className={styles.mobileBrandTitle}>SmartHire</h1>
            <p className={styles.mobileBrandSub}>Candidate Portal</p>
          </div>
        </div>
        <button onClick={() => setShowNotifs(o => !o)} className={styles.notifBtn}>
          <BellIcon size={20} />
          {unread > 0 && <span className={styles.badge}>{unread}</span>}
        </button>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && <div className={styles.overlay} onClick={() => setMobileOpen(false)} />}

      {/* Notifications dropdown */}
      {showNotifs && (
        <>
          <div className={styles.notifBackdrop} onClick={() => setShowNotifs(false)} />
          <div className={styles.notifPanel}>
            <div className={styles.notifHeader}>
              <span className={styles.notifTitle}>Notifications</span>
              <button onClick={markAllRead} className={styles.markAllBtn}>Mark all as read</button>
            </div>
            <div className={styles.notifList}>
              {notifications.slice(0, 5).map(n => (
                <div key={n.id} onClick={() => handleNotifClick(n)} className={`${styles.notifItem} ${!n.isRead ? styles.notifUnread : ""} ${getNotifRoute(n) ? styles.notifClickable ?? "" : ""}`} style={{ cursor: getNotifRoute(n) ? "pointer" : "default" }}>
                  <div className={styles.notifItemInner}>
                    {!n.isRead && <div className={styles.unreadDot} />}
                    <div className={styles.notifContent}>
                      <h4 className={styles.notifItemTitle}>{n.title}</h4>
                      <p className={styles.notifItemMsg}>{n.message}</p>
                      <p className={styles.notifItemTime}>{new Date(n.createdAt).toLocaleTimeString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${mobileOpen ? styles.sidebarOpen : ""}`}>
        <div className={styles.sidebarBrand}>
          <h1 className={styles.brandTitle}>SmartHire</h1>
          <p className={styles.brandSub}>Candidate Portal</p>
        </div>

        <nav className={styles.nav}>
          {NAV.map(({ name, href, Icon }) => {
            const active = location.pathname === href || (href !== "/candidate" && location.pathname.startsWith(href));
            return (
              <Link key={name} to={href} onClick={() => setMobileOpen(false)} className={`${styles.navItem} ${active ? styles.navItemActive : ""}`}>
                <Icon size={20} />
                <span className={styles.navLabel}>{name}</span>
              </Link>
            );
          })}
        </nav>

        <div className={styles.sidebarFooter}>
          <button onClick={() => setShowLogoutConfirm(true)} className={styles.navItem}>
            <LogOutIcon size={20} />
            <span className={styles.navLabel}>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className={styles.main}>
        <header className={styles.desktopHeader}>
          <button onClick={() => setShowNotifs(o => !o)} className={styles.notifBtn}>
            <BellIcon size={20} />
            {unread > 0 && <span className={styles.badge}>{unread}</span>}
          </button>
        </header>
        <main className={styles.content}>
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>

      {/* Logout modal */}
      {showLogoutConfirm && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modal}>
            <h2 className={styles.modalTitle}>Sign Out</h2>
            <p className={styles.modalText}>Are you sure you want to sign out? You can always sign back in to continue your job search.</p>
            <div className={styles.modalBtns}>
              <button onClick={() => setShowLogoutConfirm(false)} className={styles.cancelBtn}>Cancel</button>
              <button onClick={handleSignOut} className={styles.signOutBtn}>Sign Out</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

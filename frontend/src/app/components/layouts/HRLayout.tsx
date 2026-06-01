import { useState, useEffect } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboardIcon, BriefcaseIcon, FileTextIcon, Building2Icon, BarChart3Icon, ShieldCheckIcon, AlertTriangleIcon, BellIcon, LogOutIcon, MenuIcon, XIcon, SettingsIcon, FileCheckIcon } from "../../../components/Icons";
import { useAuth } from "../../../context/AuthContext";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { logoutApi } from "../../../features/auth/api/authApi";
import ErrorBoundary from "../../../components/ErrorBoundary";
import type { Notification } from "../../../types";
import { getHrNotificationRoute } from "../../../utils/notificationRoutes";
import styles from "../../layouts/HRLayout.module.css";

const NAV = [
  { name: "Dashboard",            href: "/hr",                   Icon: LayoutDashboardIcon },
  { name: "Campaigns",            href: "/hr/campaigns",         Icon: BriefcaseIcon       },
  { name: "Assessments",          href: "/hr/assessments",       Icon: FileTextIcon        },
  { name: "Company Profile",      href: "/hr/company",           Icon: Building2Icon       },
  { name: "Analytics",            href: "/hr/analytics",         Icon: BarChart3Icon       },
  { name: "Behavioral Analytics", href: "/hr/behavioral-flags",  Icon: AlertTriangleIcon   },
  { name: "Anti-Cheat Config",    href: "/hr/anti-cheat",        Icon: ShieldCheckIcon     },
  { name: "Grading Queue",        href: "/hr/grading",           Icon: FileCheckIcon       },
  { name: "Notifications",        href: "/hr/notifications",     Icon: BellIcon            },
  { name: "Settings",             href: "/hr/settings",          Icon: SettingsIcon        },
];

export default function HRLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout: clearAuth } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [mobileOpen, setMobileOpen]       = useState(false);
  const [showNotifs, setShowNotifs]       = useState(false);
  const [showLogout, setShowLogout]       = useState(false);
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

  async function handleNotifClick(n: Notification) {
    setShowNotifs(false);
    if (!n.isRead) await markRead(n.id);
    navigate(getHrNotificationRoute(n));
  }

  async function handleSignOut() {
    setShowLogout(false);
    await logoutApi();
    clearAuth();
    navigate("/login");
  }

  return (
    <div className={styles.layout}>
      {/* Mobile header */}
      <div className={styles.mobileHeader}>
        <div className={styles.mobileLeft}>
          <button onClick={() => setMobileOpen(o => !o)} className={styles.iconBtn}>
            {mobileOpen ? <XIcon size={24} /> : <MenuIcon size={24} />}
          </button>
          <div className={styles.mobileBrand}>
            <h1 className={styles.mobileBrandTitle}>SmartHire</h1>
            <p className={styles.mobileBrandSub}>HR Portal</p>
          </div>
        </div>
        <button onClick={() => setShowNotifs(o => !o)} className={styles.notifBtn}>
          <BellIcon size={20} />
          {unread > 0 && <span className={styles.badge}>{unread}</span>}
        </button>
      </div>

      {mobileOpen && <div className={styles.overlay} onClick={() => setMobileOpen(false)} />}

      {/* Notifications */}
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
                <div key={n.id} onClick={() => handleNotifClick(n)} className={`${styles.notifItem} ${!n.isRead ? styles.notifUnread : ""}`}>
                  <div className={styles.notifItemInner}>
                    {!n.isRead && <div className={styles.unreadDot} />}
                    <div>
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
        <div className={styles.brand}>
          <h1 className={styles.brandTitle}>SmartHire</h1>
          <p className={styles.brandSub}>HR Portal</p>
        </div>
        <nav className={styles.nav}>
          {NAV.map(({ name, href, Icon }) => {
            const active = location.pathname === href || (href !== "/hr" && location.pathname.startsWith(href));
            return (
              <Link key={name} to={href} onClick={() => setMobileOpen(false)} className={`${styles.navItem} ${active ? styles.navItemActive : ""}`}>
                <Icon size={20} />
                <span>{name}</span>
              </Link>
            );
          })}
        </nav>
        <div className={styles.sidebarFooter}>
          <button onClick={() => setShowLogout(true)} className={styles.navItem}>
            <LogOutIcon size={20} />
            <span>Sign Out</span>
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

      {/* Logout confirm */}
      {showLogout && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modal}>
            <h2 className={styles.modalTitle}>Sign Out</h2>
            <p className={styles.modalText}>Are you sure you want to sign out?</p>
            <div className={styles.modalBtns}>
              <button onClick={() => setShowLogout(false)} className={styles.cancelBtn}>Cancel</button>
              <button onClick={handleSignOut} className={styles.signOutBtn}>Sign Out</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

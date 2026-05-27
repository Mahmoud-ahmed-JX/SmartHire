import { useState } from "react";
import { BellIcon, CheckCircle2Icon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import type { Notification } from "../../../types";
import styles from "./NotificationCenter.module.css";

const TrashIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>;
type FilterType = "all" | "unread";

export default function NotificationCenter() {
  const { data: notifData, loading, error, refetch } = useApiData<Notification[] | { items: Notification[] }>(ENDPOINTS.NOTIFICATIONS.LIST);
  const notifications: Notification[] = Array.isArray(notifData) ? notifData : (notifData as any)?.items ?? [];
  const [filter, setFilter] = useState<FilterType>("all");

  const visible = filter === "unread" ? notifications.filter(n => !n.isRead) : notifications;
  const unreadCount = notifications.filter(n => !n.isRead).length;

  async function markRead(id: string) { try { await api.put(ENDPOINTS.NOTIFICATIONS.READ(id)); refetch(); } catch {} }
  async function markAll() { try { await api.put(ENDPOINTS.NOTIFICATIONS.READ_ALL); refetch(); } catch {} }
  async function del(id: string) { try { await api.delete(ENDPOINTS.NOTIFICATIONS.DELETE(id)); refetch(); } catch {} }

  if (loading) return <ListSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div><h1 className={styles.pageTitle}>Notifications</h1><p className={styles.pageSubtitle}>{unreadCount > 0 ? `${unreadCount} unread` : "All caught up!"}</p></div>
        {unreadCount > 0 && <button onClick={markAll} className={styles.markAllBtn}><CheckCircle2Icon size={16} /> Mark all as read</button>}
      </div>
      <div className={styles.listCard}>
        <div className={styles.filterRow}>
          <button onClick={() => setFilter("all")}    className={`${styles.filterTab} ${filter === "all"    ? styles.filterTabActive : ""}`}>All ({notifications.length})</button>
          <button onClick={() => setFilter("unread")} className={`${styles.filterTab} ${filter === "unread" ? styles.filterTabActive : ""}`}>Unread ({unreadCount})</button>
        </div>
        <div className={styles.notifList}>
          {visible.length === 0 && <div className={styles.empty}><BellIcon size={32} className={styles.emptyIcon} /><p>No notifications</p></div>}
          {visible.map(n => (
            <div key={n.id} className={`${styles.notifRow} ${!n.isRead ? styles.notifUnread : ""}`}>
              <div className={styles.notifBody}>
                <div className={styles.notifContent}>
                  <div className={styles.notifTitleRow}>
                    <span className={styles.notifTitle}>{n.title}</span>
                    {!n.isRead && <span className={styles.unreadBadge}>New</span>}
                  </div>
                  <p className={styles.notifMessage}>{n.message}</p>
                  <span className={styles.notifTime}>{new Date(n.createdAt).toLocaleString()}</span>
                </div>
                <div className={styles.notifActions}>
                  {!n.isRead && <button onClick={() => markRead(n.id)} className={styles.readBtn} title="Mark read"><CheckCircle2Icon size={16} /></button>}
                  <button onClick={() => del(n.id)} className={styles.deleteBtn} title="Delete"><TrashIcon /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

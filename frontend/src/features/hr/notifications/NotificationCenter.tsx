import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Check, Trash2 } from "lucide-react";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { useToast } from "../../../app/components/Toast";
import { getHrNotificationRoute } from "../../../utils/notificationRoutes";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

interface BackendNotification {
  id: string;
  title: string;
  message: string;
  type?: string;
  category?: string;
  isRead: boolean;
  createdAt: string;
  relatedEntityId?: string;
  link?: string;
}

function relativeTime(iso: string): string {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const d = Math.floor(h / 24);
  if (d === 1) return "yesterday";
  if (d < 30) return `${d} days ago`;
  return new Date(iso).toLocaleDateString();
}

function normaliseCategory(n: BackendNotification): string {
  const c = (n.category ?? n.type ?? "").toLowerCase();
  if (c.includes("applic")) return "application";
  if (c.includes("assess")) return "assessment";
  if (c.includes("campaign")) return "campaign";
  return "system";
}

export default function NotificationCenter() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<BackendNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "unread" | "application" | "assessment" | "campaign" | "system">("all");

  const fetchNotifications = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<PagedOrArray<BackendNotification>>(ENDPOINTS.NOTIFICATIONS.LIST);
      const arr = Array.isArray(data) ? data : data.items ?? [];
      setNotifications(arr);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.isRead).length, [notifications]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === "all") return true;
      if (filter === "unread") return !n.isRead;
      return normaliseCategory(n) === filter;
    });
  }, [notifications, filter]);

  const markAsRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    try {
      await api.put(ENDPOINTS.NOTIFICATIONS.READ(id));
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to mark as read", "error");
      fetchNotifications();
    }
  };

  const markAllAsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      await api.put(ENDPOINTS.NOTIFICATIONS.READ_ALL);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to mark all as read", "error");
      fetchNotifications();
    }
  };

  const handleNotifClick = async (notif: BackendNotification) => {
    if (!notif.isRead) await markAsRead(notif.id);
    navigate(getHrNotificationRoute(notif));
  };

  const deleteNotification = async (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    try {
      await api.delete(ENDPOINTS.NOTIFICATIONS.DELETE(id));
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to delete", "error");
      fetchNotifications();
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl text-zinc-900">Notifications</h1>
        <p className="text-sm sm:text-base text-zinc-600 mt-1">
          {unreadCount > 0 ? `You have ${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}` : "You're all caught up!"}
        </p>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-zinc-200">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-2 flex-wrap">
              {(["all", "unread", "application", "assessment", "campaign"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
                    filter === f ? "bg-blue-600 text-white" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                  }`}
                >
                  {f === "all" ? "All" : f === "unread" ? `Unread (${unreadCount})` : f.charAt(0).toUpperCase() + f.slice(1) + "s"}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 sm:ml-auto">
              {unreadCount > 0 && (
                <button onClick={markAllAsRead} className="flex items-center gap-2 px-3 py-1.5 text-xs text-blue-600 hover:text-blue-700">
                  <Check className="w-4 h-4" />
                  Mark all as read
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="divide-y divide-zinc-200">
          {loading ? (
            <div className="p-10 text-center text-sm text-zinc-500">Loading notifications…</div>
          ) : error ? (
            <div className="p-10 text-center text-sm text-red-600">{error}</div>
          ) : filteredNotifications.length === 0 ? (
            <div className="p-12 text-center">
              <Bell className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
              <p className="text-sm text-zinc-600">No notifications to display</p>
            </div>
          ) : (
            filteredNotifications.map((notif) => (
              <div key={notif.id} className={`p-4 sm:p-6 hover:bg-zinc-50 transition-colors ${!notif.isRead ? "bg-blue-50/30" : ""}`}>
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 mt-1">
                    <div className={`w-2 h-2 rounded-full ${!notif.isRead ? "bg-blue-600" : "bg-transparent"}`} />
                  </div>

                  <div className="flex-1 min-w-0 cursor-pointer" onClick={() => handleNotifClick(notif)}>
                    <h3 className="text-sm text-zinc-900">{notif.title}</h3>
                    <p className="text-xs text-zinc-600 mt-1">{notif.message}</p>
                    <p className="text-xs text-zinc-500 mt-2">{relativeTime(notif.createdAt)}</p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {!notif.isRead && (
                      <button onClick={() => markAsRead(notif.id)} className="p-1.5 text-zinc-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors" title="Mark as read">
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                    <button onClick={() => deleteNotification(notif.id)} className="p-1.5 text-zinc-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

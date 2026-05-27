import { useState } from "react";
import { Bell, Check, Filter, Trash2 } from "lucide-react";

type Notification = {
  id: number;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "application" | "assessment" | "campaign" | "system";
};

const allNotifications: Notification[] = [
  { id: 1, title: "New Application", message: "John Smith applied for Senior Frontend Developer", time: "5 min ago", read: false, type: "application" },
  { id: 2, title: "Assessment Completed", message: "Sarah Johnson completed the Frontend Assessment with 92% score", time: "1 hour ago", read: false, type: "assessment" },
  { id: 3, title: "Campaign Published", message: "React Developer campaign is now live and accepting applications", time: "2 hours ago", read: false, type: "campaign" },
  { id: 4, title: "Threshold Met", message: "3 candidates passed the minimum score threshold for Senior Frontend Developer", time: "3 hours ago", read: true, type: "assessment" },
  { id: 5, title: "New Application", message: "Michael Chen applied for Full Stack Engineer", time: "4 hours ago", read: true, type: "application" },
  { id: 6, title: "Assessment Scheduled", message: "Assessment scheduled for React Developer campaign (5 candidates notified)", time: "5 hours ago", read: true, type: "assessment" },
  { id: 7, title: "Campaign Expired", message: "Backend Developer campaign application deadline has passed", time: "Yesterday", read: true, type: "campaign" },
  { id: 8, title: "System Update", message: "SmartHire system will undergo maintenance on Apr 25, 2026", time: "2 days ago", read: true, type: "system" },
];

export default function NotificationCenter() {
  const [filter, setFilter] = useState<"all" | "unread" | "application" | "assessment" | "campaign" | "system">("all");
  const [notifications, setNotifications] = useState(allNotifications);

  const filteredNotifications = notifications.filter((notif) => {
    if (filter === "all") return true;
    if (filter === "unread") return !notif.read;
    return notif.type === filter;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: number) => {
    setNotifications(notifications.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id: number) => {
    setNotifications(notifications.filter((n) => n.id !== id));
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
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-zinc-200">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            {/* Filters */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setFilter("all")}
                className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
                  filter === "all" ? "bg-blue-600 text-white" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilter("unread")}
                className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
                  filter === "unread" ? "bg-blue-600 text-white" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                }`}
              >
                Unread ({unreadCount})
              </button>
              <button
                onClick={() => setFilter("application")}
                className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
                  filter === "application" ? "bg-blue-600 text-white" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                }`}
              >
                Applications
              </button>
              <button
                onClick={() => setFilter("assessment")}
                className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
                  filter === "assessment" ? "bg-blue-600 text-white" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                }`}
              >
                Assessments
              </button>
              <button
                onClick={() => setFilter("campaign")}
                className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
                  filter === "campaign" ? "bg-blue-600 text-white" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                }`}
              >
                Campaigns
              </button>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 sm:ml-auto">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="flex items-center gap-2 px-3 py-1.5 text-xs text-blue-600 hover:text-blue-700"
                >
                  <Check className="w-4 h-4" />
                  Mark all as read
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Notifications list */}
        <div className="divide-y divide-zinc-200">
          {filteredNotifications.length === 0 ? (
            <div className="p-12 text-center">
              <Bell className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
              <p className="text-sm text-zinc-600">No notifications to display</p>
            </div>
          ) : (
            filteredNotifications.map((notif) => (
              <div
                key={notif.id}
                className={`p-4 sm:p-6 hover:bg-zinc-50 transition-colors ${!notif.read ? "bg-blue-50/30" : ""}`}
              >
                <div className="flex items-start gap-4">
                  {/* Unread indicator */}
                  <div className="flex-shrink-0 mt-1">
                    {!notif.read ? (
                      <div className="w-2 h-2 bg-blue-600 rounded-full" />
                    ) : (
                      <div className="w-2 h-2 bg-transparent rounded-full" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm text-zinc-900">{notif.title}</h3>
                    <p className="text-xs text-zinc-600 mt-1">{notif.message}</p>
                    <p className="text-xs text-zinc-500 mt-2">{notif.time}</p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {!notif.read && (
                      <button
                        onClick={() => markAsRead(notif.id)}
                        className="p-1.5 text-zinc-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        title="Mark as read"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => deleteNotification(notif.id)}
                      className="p-1.5 text-zinc-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                      title="Delete"
                    >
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

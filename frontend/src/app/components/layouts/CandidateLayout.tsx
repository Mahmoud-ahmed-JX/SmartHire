import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, User, Briefcase, Target, TrendingUp, BookOpen, History, Settings, LogOut, Layout, Menu, X, Bell, FileCheck, Bookmark } from "lucide-react";
import { useState } from "react";
import { useToast } from "../Toast";
import { useAuth } from "../../../context/AuthContext";

export default function CandidateLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const unreadCount = 2;

  const handleSignOut = () => {
    setShowLogoutConfirm(false);
    logout();
    showToast("You have been signed out successfully", "success");
    navigate("/login", { replace: true });
  };

  const navigation = [
    { name: "Dashboard", href: "/candidate", icon: LayoutDashboard },
    { name: "Browse Jobs", href: "/candidate/jobs", icon: Briefcase },
    { name: "Saved Jobs", href: "/candidate/jobs/saved", icon: Bookmark },
    { name: "My Applications", href: "/candidate/applications", icon: FileCheck },
    { name: "Practice Mode", href: "/candidate/practice", icon: Target },
    { name: "Readiness Score", href: "/candidate/readiness", icon: TrendingUp },
    { name: "Skill Gaps", href: "/candidate/skill-gaps", icon: BookOpen },
    { name: "Recommendations", href: "/candidate/recommendations", icon: BookOpen },
    { name: "Progress", href: "/candidate/progress", icon: History },
    { name: "Notifications", href: "/candidate/notifications", icon: Bell },
    { name: "Profile", href: "/candidate/profile", icon: User },
    { name: "Settings", href: "/candidate/settings", icon: Settings },
  ];

  const notifications = [
    { id: 1, title: "Assessment Available", message: "Your assessment for Frontend Developer role is now available", time: "10 min ago", read: false },
    { id: 2, title: "Application Update", message: "Your application for React Developer was reviewed", time: "2 hours ago", read: false },
    { id: 3, title: "New Job Match", message: "3 new jobs match your profile", time: "1 day ago", read: true },
  ];

  return (
    <div className="flex h-screen bg-zinc-50">
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-zinc-200 z-50 h-16 flex items-center justify-between px-4">
        <div className="flex items-center">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 -ml-2 text-zinc-700 hover:bg-zinc-100 rounded-lg"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <div className="ml-4">
            <h1 className="text-lg text-zinc-900">SmartHire</h1>
            <p className="text-xs text-zinc-500">Candidate Portal</p>
          </div>
        </div>
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className="relative p-2 text-zinc-700 hover:bg-zinc-100 rounded-lg"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-600 text-white text-xs rounded-full flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile sidebar overlay */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Notification dropdown */}
      {showNotifications && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowNotifications(false)}
          />
          <div className="fixed top-16 lg:top-4 right-4 w-96 max-w-[calc(100vw-2rem)] bg-white rounded-xl border border-zinc-200 shadow-xl z-50 max-h-[80vh] overflow-hidden flex flex-col">
            <div className="p-4 border-b border-zinc-200">
              <div className="flex items-center justify-between">
                <h3 className="text-sm text-zinc-900">Notifications</h3>
                <button className="text-xs text-blue-600 hover:text-blue-700">Mark all as read</button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-4 border-b border-zinc-200 hover:bg-zinc-50 cursor-pointer ${!notif.read ? 'bg-blue-50/50' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    {!notif.read && <div className="w-2 h-2 bg-blue-600 rounded-full mt-1.5" />}
                    <div className="flex-1">
                      <h4 className="text-sm text-zinc-900">{notif.title}</h4>
                      <p className="text-xs text-zinc-600 mt-1">{notif.message}</p>
                      <p className="text-xs text-zinc-500 mt-1">{notif.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-3 border-t border-zinc-200">
              <Link
                to="/candidate/notifications"
                onClick={() => setShowNotifications(false)}
                className="block text-center text-xs text-blue-600 hover:text-blue-700"
              >
                View all notifications
              </Link>
            </div>
          </div>
        </>
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-40
        w-64 bg-white border-r border-zinc-200 flex flex-col
        transform transition-transform duration-200 ease-in-out
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 border-b border-zinc-200 lg:block hidden">
          <h1 className="text-xl text-zinc-900">SmartHire</h1>
          <p className="text-sm text-zinc-500 mt-1">Candidate Portal</p>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto mt-16 lg:mt-0">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href ||
              (item.href !== "/candidate" && location.pathname.startsWith(item.href));

            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive
                    ? "bg-blue-50 text-blue-600"
                    : "text-zinc-700 hover:bg-zinc-100"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm">{item.name}</span>
              </Link>
            );
          })}

          <div className="pt-4 mt-4 border-t border-zinc-200">
            <Link
              to="/features"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-zinc-700 hover:bg-zinc-100 transition-colors"
            >
              <Layout className="w-5 h-5" />
              <span className="text-sm">All Features</span>
            </Link>
          </div>
        </nav>

        <div className="p-4 border-t border-zinc-200">
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-zinc-700 hover:bg-zinc-100 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm">Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Desktop header */}
        <header className="hidden lg:flex items-center justify-end px-6 py-4 bg-white border-b border-zinc-200">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-zinc-700 hover:bg-zinc-100 rounded-lg"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-600 text-white text-xs rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
        </header>

        <main className="flex-1 overflow-auto pt-16 lg:pt-0">
          <Outlet />
        </main>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h2 className="text-lg text-zinc-900 mb-2">Sign Out</h2>
            <p className="text-sm text-zinc-600 mb-6">
              Are you sure you want to sign out? You can always sign back in to continue your job search.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="px-4 py-2 text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSignOut}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
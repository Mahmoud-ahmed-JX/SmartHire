import { useEffect, useState } from "react";
import { Save, Bell, Lock, Globe } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { useToast } from "../../../app/components/Toast";
import type { CandidateSettings as CandidateSettingsDto } from "../../../types";

const DEFAULTS: CandidateSettingsDto = {
  emailNotificationsEnabled: true,
  jobAlertsEnabled: true,
  assessmentRemindersEnabled: true,
  progressUpdatesEnabled: true,
  dailyDigestEnabled: false,
  productUpdatesEnabled: false,
  marketingNotificationsEnabled: false,
  language: "English",
  timeZone: "UTC",
  dateFormat: "MM/DD/YYYY",
  twoFactorEnabled: false,
};

const LANGS = ["English", "Spanish", "French", "German", "Arabic"];
const TZS = ["UTC", "Pacific Time (PT)", "Mountain Time (MT)", "Central Time (CT)", "Eastern Time (ET)", "Europe/London", "Europe/Berlin", "Asia/Dubai"];
const DATE_FORMATS = ["MM/DD/YYYY", "DD/MM/YYYY", "YYYY-MM-DD"];

export default function CandidateSettings() {
  const { showToast } = useToast();
  const { data } = useApiData<CandidateSettingsDto>(ENDPOINTS.CANDIDATE.SETTINGS);
  const [settings, setSettings] = useState<CandidateSettingsDto>(DEFAULTS);
  const [pwd, setPwd] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [saving, setSaving] = useState(false);
  const [changingPwd, setChangingPwd] = useState(false);

  useEffect(() => {
    if (data) setSettings({ ...DEFAULTS, ...data });
  }, [data]);

  const toggle = (k: keyof CandidateSettingsDto) => {
    setSettings((prev) => ({ ...prev, [k]: !prev[k] }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(ENDPOINTS.CANDIDATE.SETTINGS, settings);
      showToast("Settings saved", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (pwd.newPassword !== pwd.confirmPassword) {
      showToast("New passwords do not match", "error");
      return;
    }
    if (pwd.newPassword.length < 8) {
      showToast("Password must be at least 8 characters", "error");
      return;
    }
    setChangingPwd(true);
    try {
      await api.post(ENDPOINTS.AUTH.CHANGE_PASSWORD, pwd);
      showToast("Password changed", "success");
      setPwd({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Password change failed", "error");
    } finally {
      setChangingPwd(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl text-zinc-900">Settings</h1>
        <p className="text-zinc-600 mt-1">Manage your account preferences and notifications</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
            <div className="flex items-center gap-3 mb-6">
              <Bell className="w-5 h-5 text-zinc-600" />
              <h2 className="text-lg text-zinc-900">Notifications</h2>
            </div>
            <div className="space-y-4">
              {([
                ["emailNotificationsEnabled", "Email Notifications", "Receive updates about your applications"],
                ["jobAlertsEnabled", "Job Alerts", "Get notified about new job matches"],
                ["assessmentRemindersEnabled", "Assessment Reminders", "Reminders to complete assessments"],
                ["progressUpdatesEnabled", "Progress Updates", "Weekly summary of your progress"],
                ["dailyDigestEnabled", "Daily Digest", "Daily summary email"],
                ["productUpdatesEnabled", "Product Updates", "New features and platform changes"],
                ["marketingNotificationsEnabled", "Marketing Emails", "Promotions and tips"],
              ] as const).map(([key, title, sub]) => (
                <label key={key} className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm text-zinc-900">{title}</div>
                    <div className="text-xs text-zinc-600 mt-1">{sub}</div>
                  </div>
                  <input type="checkbox" checked={Boolean(settings[key])} onChange={() => toggle(key)} className="rounded" />
                </label>
              ))}
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
            <div className="flex items-center gap-3 mb-6">
              <Globe className="w-5 h-5 text-zinc-600" />
              <h2 className="text-lg text-zinc-900">Preferences</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-700 mb-2">Language</label>
                <select value={settings.language} onChange={(e) => setSettings({ ...settings, language: e.target.value })} className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  {LANGS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-zinc-700 mb-2">Time Zone</label>
                <select value={settings.timeZone} onChange={(e) => setSettings({ ...settings, timeZone: e.target.value })} className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  {TZS.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-zinc-700 mb-2">Date Format</label>
                <select value={settings.dateFormat} onChange={(e) => setSettings({ ...settings, dateFormat: e.target.value })} className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  {DATE_FORMATS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
            <div className="flex items-center gap-3 mb-6">
              <Lock className="w-5 h-5 text-zinc-600" />
              <h2 className="text-lg text-zinc-900">Privacy &amp; Security</h2>
            </div>
            <div className="space-y-4">
              <label className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm text-zinc-900">Two-Factor Authentication</div>
                  <div className="text-xs text-zinc-600 mt-1">Require a code when logging in</div>
                </div>
                <input type="checkbox" checked={settings.twoFactorEnabled} onChange={() => toggle("twoFactorEnabled")} className="rounded" />
              </label>

              <div className="pt-4 border-t border-zinc-100">
                <h3 className="text-sm text-zinc-900 mb-3">Change Password</h3>
                <div className="space-y-3">
                  <input type="password" value={pwd.currentPassword} onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })} placeholder="Current password" className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <input type="password" value={pwd.newPassword} onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} placeholder="New password (8+ chars)" className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <input type="password" value={pwd.confirmPassword} onChange={(e) => setPwd({ ...pwd, confirmPassword: e.target.value })} placeholder="Confirm new password" className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <button onClick={handleChangePassword} disabled={changingPwd || !pwd.currentPassword || !pwd.newPassword} className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm disabled:opacity-50">
                    {changingPwd ? "Changing…" : "Change Password"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={handleSave} disabled={saving} className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50">
              <Save className="w-4 h-4" />
              {saving ? "Saving…" : "Save Settings"}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl">
            <h3 className="text-sm text-blue-900 mb-2">About settings</h3>
            <p className="text-xs text-blue-700">
              Notification preferences and language settings update across the platform immediately.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

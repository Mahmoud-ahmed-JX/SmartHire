import { useState, useEffect } from "react";
import { SaveIcon, BellIcon, GlobeIcon, LockIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import { changePassword } from "../../auth/api/authApi";
import type { CandidateSettings } from "../../../types";
import styles from "./CandidateSettings.module.css";

function ToggleRow({ label, sub, checked, onChange }: { label: string; sub: string; checked: boolean; onChange: () => void }) {
  return (
    <div className={styles.toggleRow}>
      <div><div className={styles.toggleLabel}>{label}</div><div className={styles.toggleSub}>{sub}</div></div>
      <button type="button" onClick={onChange} className={`${styles.toggle} ${checked ? styles.toggleOn : styles.toggleOff}`}>
        <div className={`${styles.toggleKnob} ${checked ? styles.toggleKnobOn : styles.toggleKnobOff}`} />
      </button>
    </div>
  );
}

export default function CandidateSettingsPage() {
  const { data: settings, loading, error, refetch } = useApiData<CandidateSettings>(ENDPOINTS.CANDIDATE.SETTINGS);
  const [form, setForm]       = useState<CandidateSettings | null>(null);
  const [saved, setSaved]     = useState(false);
  const [saveErr, setSaveErr] = useState("");
  const [pwForm, setPwForm]   = useState({ current: "", next: "", confirm: "" });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg]     = useState("");

  useEffect(() => { if (settings) setForm({ ...settings }); }, [settings]);

  function toggle(key: keyof CandidateSettings) {
    setForm(prev => prev ? { ...prev, [key]: !(prev[key]) } : prev);
  }

  async function handleSave() {
    if (!form) return;
    setSaveErr("");
    try {
      // Backend UpdateCandidateSettingsDto field names exactly match CandidateSettings interface
      await api.put(ENDPOINTS.CANDIDATE.SETTINGS, {
        emailNotificationsEnabled: form.emailNotificationsEnabled,
        jobAlertsEnabled: form.jobAlertsEnabled,
        assessmentRemindersEnabled: form.assessmentRemindersEnabled,
        progressUpdatesEnabled: form.progressUpdatesEnabled,
        dailyDigestEnabled: form.dailyDigestEnabled,
        productUpdatesEnabled: form.productUpdatesEnabled,
        marketingNotificationsEnabled: form.marketingNotificationsEnabled,
        language: form.language,
        timeZone: form.timeZone,
        dateFormat: form.dateFormat,
      });
      refetch();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e: any) { setSaveErr(e.message); }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (pwForm.next !== pwForm.confirm) { setPwMsg("Passwords do not match"); return; }
    setPwSaving(true); setPwMsg("");
    try {
      await changePassword({ currentPassword: pwForm.current, newPassword: pwForm.next, confirmPassword: pwForm.confirm });
      setPwMsg("Password changed successfully");
      setPwForm({ current: "", next: "", confirm: "" });
    } catch (err: any) { setPwMsg(err.message ?? "Failed to change password"); }
    finally { setPwSaving(false); }
  }

  if (loading) return <ListSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;
  if (!form)   return null;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Settings</h1>
        <p className={styles.pageSubtitle}>Manage your preferences and account</p>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}><BellIcon size={18} /><h2 className={styles.sectionTitle}>Notifications</h2></div>
        <ToggleRow label="Email Notifications"   sub="Receive important updates via email"    checked={form.emailNotificationsEnabled}   onChange={() => toggle("emailNotificationsEnabled")} />
        <ToggleRow label="Job Alerts"            sub="Get notified about matching jobs"       checked={form.jobAlertsEnabled}            onChange={() => toggle("jobAlertsEnabled")} />
        <ToggleRow label="Assessment Reminders"  sub="Reminders for upcoming assessments"    checked={form.assessmentRemindersEnabled}  onChange={() => toggle("assessmentRemindersEnabled")} />
        <ToggleRow label="Progress Updates"      sub="Weekly progress report"                checked={form.progressUpdatesEnabled}      onChange={() => toggle("progressUpdatesEnabled")} />
        <ToggleRow label="Daily Digest"          sub="Daily summary of activity"             checked={form.dailyDigestEnabled}          onChange={() => toggle("dailyDigestEnabled")} />
        <ToggleRow label="Product Updates"       sub="New features and improvements"         checked={form.productUpdatesEnabled}       onChange={() => toggle("productUpdatesEnabled")} />
        <ToggleRow label="Marketing"             sub="Promotions and tips"                   checked={form.marketingNotificationsEnabled} onChange={() => toggle("marketingNotificationsEnabled")} />
      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}><GlobeIcon size={18} /><h2 className={styles.sectionTitle}>Preferences</h2></div>
        <div className={styles.selectRow}>
          <label className={styles.selectLabel}>Language</label>
          <select className={styles.select} value={form.language} onChange={e => setForm(p => p ? { ...p, language: e.target.value } : p)}>
            <option value="en">English</option>
            <option value="ar">Arabic</option>
          </select>
        </div>
        <div className={styles.selectRow}>
          <label className={styles.selectLabel}>Timezone</label>
          <select className={styles.select} value={form.timeZone} onChange={e => setForm(p => p ? { ...p, timeZone: e.target.value } : p)}>
            <option value="UTC">UTC</option>
            <option value="Africa/Cairo">Africa/Cairo (EET)</option>
            <option value="America/New_York">America/New_York (ET)</option>
            <option value="Europe/London">Europe/London (GMT)</option>
          </select>
        </div>
        <div className={styles.selectRow}>
          <label className={styles.selectLabel}>Date Format</label>
          <select className={styles.select} value={form.dateFormat} onChange={e => setForm(p => p ? { ...p, dateFormat: e.target.value } : p)}>
            <option value="dd/MM/yyyy">DD/MM/YYYY</option>
            <option value="MM/dd/yyyy">MM/DD/YYYY</option>
            <option value="yyyy-MM-dd">YYYY-MM-DD</option>
          </select>
        </div>
      </div>

      {saveErr && <div className={styles.errorMsg}>{saveErr}</div>}
      <button onClick={handleSave} className={styles.saveBtn}><SaveIcon size={16} /> Save Settings</button>
      {saved && <div className={styles.successMsg}>Settings saved!</div>}

      <div className={styles.section}>
        <div className={styles.sectionHeader}><LockIcon size={18} /><h2 className={styles.sectionTitle}>Change Password</h2></div>
        <form onSubmit={handleChangePassword} className={styles.pwForm}>
          <input type="password" className={styles.input} placeholder="Current password"     value={pwForm.current} onChange={e => setPwForm(p => ({ ...p, current: e.target.value }))} required />
          <input type="password" className={styles.input} placeholder="New password"         value={pwForm.next}    onChange={e => setPwForm(p => ({ ...p, next: e.target.value }))} required />
          <input type="password" className={styles.input} placeholder="Confirm new password" value={pwForm.confirm} onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))} required />
          {pwMsg && <div className={styles[pwMsg.includes("success") ? "successMsg" : "errorMsg"]}>{pwMsg}</div>}
          <button type="submit" disabled={pwSaving} className={styles.saveBtn}>{pwSaving ? "Changing…" : "Change Password"}</button>
        </form>
      </div>
    </div>
  );
}

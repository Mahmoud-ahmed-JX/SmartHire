import { useState, useEffect } from "react";
import { SaveIcon, GlobeIcon, SettingsIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import styles from "./HRSettings.module.css";

interface HRSettingDto {
  defaultLanguage: string;
  defaultTimeZone: string;
  emailFromName?: string;
  brandingPrimaryColor?: string;
}

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "ar", label: "Arabic" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "es", label: "Spanish" },
];

const TIMEZONES = [
  "UTC",
  "Africa/Cairo",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Riyadh",
  "Asia/Kolkata",
  "Asia/Tokyo",
  "Australia/Sydney",
];

export default function HRSettings() {
  const { data, loading, error, refetch } = useApiData<HRSettingDto>(ENDPOINTS.HR.SETTINGS);
  const [form, setForm] = useState<HRSettingDto>({
    defaultLanguage: "en",
    defaultTimeZone: "UTC",
    emailFromName: "",
    brandingPrimaryColor: "#3b82f6",
  });
  const [saved, setSaved] = useState(false);
  const [saveErr, setSaveErr] = useState("");

  useEffect(() => {
    if (data) setForm({ ...data });
  }, [data]);

  function set(key: keyof HRSettingDto, val: string) {
    setForm(p => ({ ...p, [key]: val }));
  }

  async function handleSave() {
    setSaveErr("");
    try {
      await api.put(ENDPOINTS.HR.SETTINGS, {
        defaultLanguage: form.defaultLanguage,
        defaultTimeZone: form.defaultTimeZone,
        emailFromName: form.emailFromName || null,
        brandingPrimaryColor: form.brandingPrimaryColor || null,
      });
      refetch();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e: any) {
      setSaveErr(e.message ?? "Failed to save settings");
    }
  }

  if (loading) return <ListSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div className={styles.headerLeft}>
          <SettingsIcon size={24} />
          <h1 className={styles.pageTitle}>HR Settings</h1>
        </div>
        <p className={styles.pageSubtitle}>Configure company-wide hiring and branding preferences</p>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <GlobeIcon size={18} />
          <h2 className={styles.sectionTitle}>Localization</h2>
        </div>

        <div className={styles.fieldRow}>
          <div className={styles.field}>
            <label className={styles.label}>Default Language</label>
            <select
              className={styles.select}
              value={form.defaultLanguage}
              onChange={e => set("defaultLanguage", e.target.value)}
            >
              {LANGUAGES.map(l => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Default Time Zone</label>
            <select
              className={styles.select}
              value={form.defaultTimeZone}
              onChange={e => set("defaultTimeZone", e.target.value)}
            >
              {TIMEZONES.map(tz => (
                <option key={tz} value={tz}>{tz}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <SettingsIcon size={18} />
          <h2 className={styles.sectionTitle}>Branding & Email</h2>
        </div>

        <div className={styles.fieldRow}>
          <div className={styles.field}>
            <label className={styles.label}>Email From Name</label>
            <input
              className={styles.input}
              value={form.emailFromName ?? ""}
              onChange={e => set("emailFromName", e.target.value)}
              placeholder="e.g. SmartHire HR Team"
            />
            <span className={styles.hint}>Sender name shown in emails sent to applicants</span>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Brand Primary Color</label>
            <div className={styles.colorRow}>
              <input
                type="color"
                className={styles.colorPicker}
                value={form.brandingPrimaryColor ?? "#3b82f6"}
                onChange={e => set("brandingPrimaryColor", e.target.value)}
              />
              <input
                className={styles.input}
                value={form.brandingPrimaryColor ?? ""}
                onChange={e => set("brandingPrimaryColor", e.target.value)}
                placeholder="#3b82f6"
                maxLength={7}
              />
            </div>
            <span className={styles.hint}>Used in branded emails and candidate-facing pages</span>
          </div>
        </div>
      </div>

      {saveErr && <div className={styles.errorMsg}>{saveErr}</div>}
      {saved   && <div className={styles.successMsg}>Settings saved!</div>}

      <button onClick={handleSave} className={styles.saveBtn}>
        <SaveIcon size={16} /> Save Settings
      </button>
    </div>
  );
}

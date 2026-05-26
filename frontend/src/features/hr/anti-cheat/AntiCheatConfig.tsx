import { useState, useEffect } from "react";
import { SaveIcon, ShieldCheckIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import type { AntiCheatSettings } from "../../../types";
import styles from "./AntiCheatConfig.module.css";

function ToggleRow({ label, sub, checked, onChange }: { label: string; sub: string; checked: boolean; onChange: () => void }) {
  return (
    <div className={styles.toggleRow}>
      <div><div className={styles.toggleLabel}>{label}</div>{sub && <div className={styles.toggleSub}>{sub}</div>}</div>
      <button type="button" onClick={onChange} className={`${styles.toggle} ${checked ? styles.toggleOn : styles.toggleOff}`}>
        <div className={`${styles.toggleKnob} ${checked ? styles.toggleKnobOn : styles.toggleKnobOff}`} />
      </button>
    </div>
  );
}

export default function AntiCheatConfig() {
  const { data: backendConfig, loading, error, refetch } = useApiData<AntiCheatSettings>(ENDPOINTS.HR.ANTI_CHEAT);
  const [form, setForm] = useState<AntiCheatSettings | null>(null);
  const [saved, setSaved] = useState(false);
  const [saveErr, setSaveErr] = useState("");

  useEffect(() => { if (backendConfig) setForm({ ...backendConfig }); }, [backendConfig]);

  function toggle(key: keyof AntiCheatSettings) {
    setForm(prev => prev ? { ...prev, [key]: !prev[key] } : prev);
  }
  function setNum(key: keyof AntiCheatSettings, val: number) {
    setForm(prev => prev ? { ...prev, [key]: val } : prev);
  }

  async function handleSave() {
    if (!form) return;
    setSaveErr("");
    try {
      await api.put(ENDPOINTS.HR.ANTI_CHEAT, form);
      refetch();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e: any) { setSaveErr(e.message); }
  }

  if (loading) return <ListSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;
  if (!form)   return null;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div className={styles.headerLeft}><ShieldCheckIcon size={24} /><h1 className={styles.pageTitle}>Anti-Cheat Configuration</h1></div>
        <p className={styles.pageSubtitle}>Configure integrity rules for assessments</p>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Question Integrity</h2>
        <ToggleRow label="Randomize Questions" sub="Shuffle question order for each candidate" checked={form.randomizeQuestions} onChange={() => toggle("randomizeQuestions")} />
        <ToggleRow label="Randomize Answers"   sub="Shuffle answer options order"              checked={form.randomizeAnswers}   onChange={() => toggle("randomizeAnswers")} />
        <ToggleRow label="Timer Enforcement"   sub="Strictly enforce time limits"              checked={form.timerEnforcement}   onChange={() => toggle("timerEnforcement")} />
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Browser Monitoring</h2>
        <ToggleRow label="Tab Switch Detection" sub="Detect when candidates leave the exam tab" checked={form.tabSwitchDetection}  onChange={() => toggle("tabSwitchDetection")} />
        <ToggleRow label="Focus Loss Detection" sub="Detect when the browser loses focus"       checked={form.focusLossDetection} onChange={() => toggle("focusLossDetection")} />

        <div className={styles.sliderRow}>
          <label className={styles.sliderLabel}>Max Tab Switches: <strong>{form.maxTabSwitches}</strong></label>
          <input type="range" min={0} max={20} value={form.maxTabSwitches}
            onChange={e => setNum("maxTabSwitches", +e.target.value)} className={styles.slider} />
        </div>
        <div className={styles.sliderRow}>
          <label className={styles.sliderLabel}>Max Focus Losses: <strong>{form.maxFocusLosses}</strong></label>
          <input type="range" min={0} max={20} value={form.maxFocusLosses}
            onChange={e => setNum("maxFocusLosses", +e.target.value)} className={styles.slider} />
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Tracking</h2>
        <ToggleRow label="Track Time Per Question" sub="Record how long candidate spends on each question" checked={form.trackTimePerQuestion ?? true} onChange={() => toggle("trackTimePerQuestion")} />
        <ToggleRow label="Track Answer Changes"    sub="Record when candidate changes their answer"          checked={form.trackAnswerChanges ?? true}    onChange={() => toggle("trackAnswerChanges")} />
        <ToggleRow label="Auto-Submit on Violation" sub="Automatically submit exam when limits exceeded"    checked={form.autoSubmitOnViolation}            onChange={() => toggle("autoSubmitOnViolation")} />
      </div>

      {saveErr && <div className={styles.errorMsg}>{saveErr}</div>}
      {saved   && <div className={styles.successMsg}>Configuration saved!</div>}
      <button onClick={handleSave} className={styles.saveBtn}><SaveIcon size={16} /> Save Configuration</button>
    </div>
  );
}

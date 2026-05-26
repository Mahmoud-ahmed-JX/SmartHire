import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeftIcon, SaveIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import type { ThresholdRules as ThresholdRulesType } from "../../../types";
import styles from "./ThresholdRules.module.css";

const InfoIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>
  </svg>
);

function SliderRow({ title, desc, value, min, max, unit = "%", onChange }: {
  title: string; desc?: string; value: number; min: number; max: number; unit?: string; onChange: (v: number) => void;
}) {
  return (
    <div className={styles.sliderRule}>
      <div><h3 className={styles.sliderRuleTitle}>{title}</h3>{desc && <p className={styles.sliderRuleDesc}>{desc}</p>}</div>
      <div className={styles.sliderValueRow}>
        <span className={styles.sliderValue}>{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} value={value} onChange={e => onChange(+e.target.value)} className={styles.slider} />
      <div className={styles.sliderMarks}><span>{min}{unit}</span><span>{max}{unit}</span></div>
    </div>
  );
}

export default function ThresholdRules() {
  const { id } = useParams<{ id: string }>();
  const { data: rules, loading, error, refetch } = useApiData<ThresholdRulesType>(
    ENDPOINTS.HR.THRESHOLD_RULES(id ?? ""), { enabled: !!id }
  );

  const [form, setForm] = useState<ThresholdRulesType | null>(null);
  const [saved, setSaved]     = useState(false);
  const [saveErr, setSaveErr] = useState("");
  const [applying, setApplying] = useState(false);
  const [applyMsg, setApplyMsg] = useState("");

  useEffect(() => { if (rules) setForm({ ...rules }); }, [rules]);

  function set<K extends keyof ThresholdRulesType>(key: K, value: ThresholdRulesType[K]) {
    setForm(prev => prev ? { ...prev, [key]: value } : prev);
  }

  async function handleSave() {
    if (!form || !id) return;
    setSaveErr("");
    try {
      await api.put(ENDPOINTS.HR.THRESHOLD_RULES(id), form);
      refetch();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e: any) { setSaveErr(e.message); }
  }

  async function handleApply() {
    if (!id) return;
    setApplying(true); setApplyMsg("");
    try {
      await api.post(ENDPOINTS.HR.APPLY_THRESHOLDS(id));
      setApplyMsg("Thresholds applied — applications updated.");
    } catch (e: any) { setApplyMsg(e.message); }
    finally { setApplying(false); }
  }

  if (loading) return <ListSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;
  if (!form)   return null;

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link to={`/hr/campaigns/${id}`} className={styles.backLink}><ArrowLeftIcon size={16} /> Back to Campaign</Link>
      </div>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Threshold Rules</h1>
        <p className={styles.pageSubtitle}>Set score thresholds to automatically filter candidates</p>
      </div>

      <div className={styles.grid}>
        <div className={styles.mainCol}>
          <div className={styles.infoBanner}>
            <InfoIcon />
            <p>Candidates must meet all enabled thresholds to be automatically qualified. Those who don't will be marked for review or rejected.</p>
          </div>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Score Thresholds</h2>
            <SliderRow title="Minimum Overall Score"     value={form.minimumOverallScore}    min={0} max={100} onChange={v => set("minimumOverallScore", v)} />
            <SliderRow title="Minimum Technical Score"   value={form.minimumTechnicalScore}   min={0} max={100} onChange={v => set("minimumTechnicalScore", v)} />
            <SliderRow title="Minimum Soft Skills Score" value={form.minimumSoftSkillsScore}  min={0} max={100} onChange={v => set("minimumSoftSkillsScore", v)} />
          </div>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Behavioral Limits</h2>
            <SliderRow title="Max Tab Switches"  value={form.maxAllowedTabSwitches}  min={0} max={20} unit="" onChange={v => set("maxAllowedTabSwitches", v)} />
            <SliderRow title="Max Focus Losses"  value={form.maxAllowedFocusLosses}  min={0} max={20} unit="" onChange={v => set("maxAllowedFocusLosses", v)} />
          </div>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Automatic Actions</h2>
            <label className={styles.checkRow}>
              <input type="checkbox" checked={form.autoQualify} onChange={e => set("autoQualify", e.target.checked)} />
              <div><div className={styles.radioLabel}>Auto-qualify</div><div className={styles.radioDesc}>Automatically qualify candidates who pass all thresholds</div></div>
            </label>
            <label className={styles.checkRow}>
              <input type="checkbox" checked={form.autoReject} onChange={e => set("autoReject", e.target.checked)} />
              <div><div className={styles.radioLabel}>Auto-reject</div><div className={styles.radioDesc}>Automatically reject candidates who fail any threshold</div></div>
            </label>
          </div>
        </div>

        <div className={styles.sidebar}>
          <div className={styles.card}>
            <h2 className={styles.sideTitle}>Current Settings</h2>
            <div className={styles.rulesList}>
              <div className={styles.rulesRow}><span>Overall Score</span><span>≥ {form.minimumOverallScore}%</span></div>
              <div className={styles.rulesRow}><span>Technical Score</span><span>≥ {form.minimumTechnicalScore}%</span></div>
              <div className={styles.rulesRow}><span>Soft Skills</span><span>≥ {form.minimumSoftSkillsScore}%</span></div>
              <div className={styles.rulesRow}><span>Max Tab Switches</span><span>≤ {form.maxAllowedTabSwitches}</span></div>
              <div className={styles.rulesRow}><span>Max Focus Losses</span><span>≤ {form.maxAllowedFocusLosses}</span></div>
            </div>
          </div>
        </div>
      </div>

      {saveErr && <div className={styles.errorMsg}>{saveErr}</div>}
      {saved   && <div className={styles.successMsg}>Rules saved!</div>}
      {applyMsg && <div className={styles.infoMsg}>{applyMsg}</div>}

      <div className={styles.btnRow}>
        <button onClick={handleSave} className={styles.saveBtn}><SaveIcon size={16} /> Save Rules</button>
        <button onClick={handleApply} disabled={applying} className={styles.applyBtn}>{applying ? "Applying…" : "Apply to Applications"}</button>
      </div>
    </div>
  );
}

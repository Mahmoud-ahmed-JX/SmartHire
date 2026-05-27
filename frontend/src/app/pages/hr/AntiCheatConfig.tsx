import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck, ShieldAlert, Eye, Shuffle, Clock, Copy,
  Monitor, ToggleLeft, ToggleRight, Save, Info, AlertTriangle,
  CheckCircle2, Settings2, Camera, Video
} from "lucide-react";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { useToast } from "../../components/Toast";

interface AntiCheatConfigDto {
  timerEnforcement: boolean;
  randomizeQuestions: boolean;
  randomizeAnswers: boolean;
  tabSwitchDetection: boolean;
  focusLossDetection: boolean;
  trackTimePerQuestion: boolean;
  trackAnswerChanges: boolean;
  maxTabSwitches: number;
  maxFocusLosses: number;
  autoSubmitOnViolation: boolean;
  cameraDetectionEnabled: boolean;
  requireCameraOn: boolean;
  maxCameraViolations: number;
}

// ─── Types & Data ─────────────────────────────────────────────────────────────
type Severity = "low" | "medium" | "high" | "disqualify";

interface RuleConfig {
  enabled: boolean;
  value?: number;
  severity?: Severity;
}

const severityOptions: { label: string; value: Severity; color: string }[] = [
  { label: "Low (Log only)", value: "low", color: "text-zinc-600 bg-zinc-50 border-zinc-200" },
  { label: "Medium (Warn)", value: "medium", color: "text-amber-700 bg-amber-50 border-amber-200" },
  { label: "High (Flag)", value: "high", color: "text-red-700 bg-red-50 border-red-200" },
  { label: "Disqualify", value: "disqualify", color: "text-white bg-red-600 border-red-600" },
];

export default function AntiCheatConfig() {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const [rules, setRules] = useState({
    questionRandomization: { enabled: true } as RuleConfig,
    answerRandomization: { enabled: true } as RuleConfig,
    cameraMonitoring: { enabled: true, severity: "high" as Severity } as RuleConfig,
    tabSwitching: { enabled: true, value: 3, severity: "high" as Severity } as RuleConfig,
    focusLoss: { enabled: true, value: 2, severity: "high" as Severity } as RuleConfig,
    copyPaste: { enabled: true, severity: "disqualify" as Severity } as RuleConfig,
    screenRecording: { enabled: false } as RuleConfig,
    ipTracking: { enabled: true } as RuleConfig,
    timeEnforcement: { enabled: true, value: 60 } as RuleConfig,
    suspiciousTyping: { enabled: true, severity: "medium" as Severity } as RuleConfig,
    deviceLock: { enabled: false } as RuleConfig,
  });

  useEffect(() => {
    api.get<AntiCheatConfigDto>(ENDPOINTS.HR.ANTI_CHEAT)
      .then((dto) => {
        setRules((prev) => ({
          ...prev,
          questionRandomization: { enabled: dto.randomizeQuestions },
          answerRandomization: { enabled: dto.randomizeAnswers },
          cameraMonitoring: { enabled: dto.cameraDetectionEnabled, severity: prev.cameraMonitoring.severity, value: dto.maxCameraViolations },
          tabSwitching: { enabled: dto.tabSwitchDetection, value: dto.maxTabSwitches, severity: prev.tabSwitching.severity },
          focusLoss: { enabled: dto.focusLossDetection, value: dto.maxFocusLosses, severity: prev.focusLoss.severity },
          timeEnforcement: { enabled: dto.timerEnforcement, value: prev.timeEnforcement.value },
        }));
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const toggle = (key: keyof typeof rules) => {
    setRules((prev) => ({
      ...prev,
      [key]: { ...prev[key], enabled: !prev[key].enabled },
    }));
  };

  const setValue = (key: keyof typeof rules, value: number) => {
    setRules((prev) => ({ ...prev, [key]: { ...prev[key], value } }));
  };

  const setSeverity = (key: keyof typeof rules, severity: Severity) => {
    setRules((prev) => ({ ...prev, [key]: { ...prev[key], severity } }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put<AntiCheatConfigDto>(ENDPOINTS.HR.ANTI_CHEAT, {
        timerEnforcement: rules.timeEnforcement.enabled,
        randomizeQuestions: rules.questionRandomization.enabled,
        randomizeAnswers: rules.answerRandomization.enabled,
        tabSwitchDetection: rules.tabSwitching.enabled,
        focusLossDetection: rules.focusLoss.enabled,
        trackTimePerQuestion: true,
        trackAnswerChanges: true,
        maxTabSwitches: rules.tabSwitching.value ?? 3,
        maxFocusLosses: rules.focusLoss.value ?? 2,
        autoSubmitOnViolation: rules.tabSwitching.severity === "disqualify" || rules.focusLoss.severity === "disqualify",
        cameraDetectionEnabled: rules.cameraMonitoring.enabled,
        requireCameraOn: rules.cameraMonitoring.enabled,
        maxCameraViolations: rules.cameraMonitoring.value ?? 3,
      });
      showToast("Anti-cheat configuration saved", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const RuleCard = ({
    icon: Icon,
    title,
    description,
    ruleKey,
    showThreshold = false,
    thresholdLabel = "Threshold",
    thresholdUnit = "",
    showSeverity = false,
    color = "blue",
    tag,
  }: {
    icon: React.ElementType;
    title: string;
    description: string;
    ruleKey: keyof typeof rules;
    showThreshold?: boolean;
    thresholdLabel?: string;
    thresholdUnit?: string;
    showSeverity?: boolean;
    color?: string;
    tag?: string;
  }) => {
    const rule = rules[ruleKey] as RuleConfig;
    const colorMap: Record<string, string> = {
      blue: "bg-blue-100 text-blue-600",
      purple: "bg-purple-100 text-purple-600",
      red: "bg-red-100 text-red-600",
      amber: "bg-amber-100 text-amber-600",
      green: "bg-green-100 text-green-600",
      zinc: "bg-zinc-100 text-zinc-600",
    };

    return (
      <div className={`bg-white rounded-xl border-2 p-5 transition-all ${
        rule.enabled ? "border-zinc-200" : "border-zinc-100 opacity-60"
      }`}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${colorMap[color] || colorMap.blue}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-sm text-zinc-900">{title}</h3>
                {tag && (
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded-full">{tag}</span>
                )}
              </div>
              <p className="text-xs text-zinc-500 leading-relaxed">{description}</p>

              {rule.enabled && (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {showThreshold && rule.value !== undefined && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-600">{thresholdLabel}:</span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setValue(ruleKey, Math.max(1, (rule.value ?? 1) - 1))}
                          className="w-6 h-6 bg-zinc-100 rounded text-zinc-700 hover:bg-zinc-200 transition-colors text-xs"
                        >−</button>
                        <span className="w-8 text-center text-sm text-zinc-900">{rule.value}</span>
                        <button
                          onClick={() => setValue(ruleKey, (rule.value ?? 1) + 1)}
                          className="w-6 h-6 bg-zinc-100 rounded text-zinc-700 hover:bg-zinc-200 transition-colors text-xs"
                        >+</button>
                        {thresholdUnit && <span className="text-xs text-zinc-500">{thresholdUnit}</span>}
                      </div>
                    </div>
                  )}
                  {showSeverity && rule.severity && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-600">Response:</span>
                      <div className="flex items-center gap-1">
                        {severityOptions.map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => setSeverity(ruleKey, opt.value)}
                            className={`px-2 py-1 text-xs rounded-lg border transition-colors ${
                              rule.severity === opt.value
                                ? opt.color
                                : "text-zinc-500 bg-white border-zinc-200 hover:border-zinc-300"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => toggle(ruleKey)}
            className={`flex-shrink-0 transition-colors ${rule.enabled ? "text-blue-600" : "text-zinc-300"}`}
          >
            {rule.enabled
              ? <ToggleRight className="w-9 h-9" />
              : <ToggleLeft className="w-9 h-9" />
            }
          </button>
        </div>
      </div>
    );
  };

  const enabledCount = Object.values(rules).filter((r) => r.enabled).length;
  const totalCount = Object.keys(rules).length;

  return (
    <div className="p-8 bg-zinc-50 min-h-screen">
      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl text-zinc-900">Anti-Cheat Configuration</h1>
            </div>
            <p className="text-zinc-600">
              Configure assessment integrity rules to ensure fair, trustworthy evaluations.
              These settings apply to all assessments in your campaigns.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/hr/behavioral-flags"
              className="flex items-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-sm"
            >
              <Eye className="w-4 h-4" />
              View Flags
            </Link>
            <button
              onClick={handleSave}
              disabled={saving || !loaded}
              className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving…" : "Save Configuration"}
            </button>
          </div>
        </div>
      </div>

      {/* ── Status Banner ──────────────────────────────────────── */}
      <div className={`flex items-center gap-4 p-4 rounded-xl border mb-8 ${
        enabledCount >= 7 ? "bg-green-50 border-green-200" :
        enabledCount >= 4 ? "bg-amber-50 border-amber-200" :
        "bg-red-50 border-red-200"
      }`}>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
          enabledCount >= 7 ? "bg-green-600" : enabledCount >= 4 ? "bg-amber-500" : "bg-red-500"
        }`}>
          {enabledCount >= 7
            ? <ShieldCheck className="w-5 h-5 text-white" />
            : <ShieldAlert className="w-5 h-5 text-white" />
          }
        </div>
        <div className="flex-1">
          <div className={`text-sm ${enabledCount >= 7 ? "text-green-900" : enabledCount >= 4 ? "text-amber-900" : "text-red-900"}`}>
            <span className="font-medium">
              {enabledCount >= 7 ? "Strong Protection" : enabledCount >= 4 ? "Moderate Protection" : "Low Protection"}
            </span>
            {" — "}{enabledCount} of {totalCount} rules are active.{" "}
            {enabledCount < 7 && "Enable more rules to improve assessment integrity."}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {[...Array(totalCount)].map((_, i) => (
            <div
              key={i}
              className={`w-2.5 h-2.5 rounded-full ${i < enabledCount ? "bg-green-500" : "bg-zinc-200"}`}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8">
        {/* ── Left Column ────────────────────────────────────── */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Shuffle className="w-4 h-4 text-zinc-500" />
            <h2 className="text-base text-zinc-700">Question & Answer Randomization</h2>
          </div>

          <RuleCard
            icon={Shuffle}
            title="Question Order Randomization"
            description="Questions are presented in a different random order for each candidate. Eliminates the advantage of sharing answers between test-takers."
            ruleKey="questionRandomization"
            color="blue"
            tag="Recommended"
          />
          <RuleCard
            icon={Shuffle}
            title="Answer Option Randomization"
            description="The order of multiple-choice answer options is randomized per candidate. Prevents pattern-based guessing or copying from screenshots."
            ruleKey="answerRandomization"
            color="blue"
          />

          <div className="flex items-center gap-2 mb-4 mt-6">
            <Camera className="w-4 h-4 text-zinc-500" />
            <h2 className="text-base text-zinc-700">Camera & Video Monitoring</h2>
          </div>

          <RuleCard
            icon={Video}
            title="Camera Monitoring"
            description="Candidate camera will be used during the assessment for monitoring. Camera access is required to start the assessment. Helps verify candidate identity and detect external assistance."
            ruleKey="cameraMonitoring"
            showSeverity
            color="purple"
            tag="VERY IMPORTANT"
          />

          <div className="flex items-center gap-2 mb-4 mt-6">
            <Monitor className="w-4 h-4 text-zinc-500" />
            <h2 className="text-base text-zinc-700">Browser & Focus Monitoring</h2>
          </div>

          <RuleCard
            icon={Monitor}
            title="Tab Switching Detection"
            description="Detects when a candidate navigates away from the assessment tab. Each occurrence is logged and flagged based on your threshold setting."
            ruleKey="tabSwitching"
            showThreshold
            thresholdLabel="Max allowed"
            thresholdUnit="switches"
            showSeverity
            color="red"
            tag="High Impact"
          />
          <RuleCard
            icon={Eye}
            title="Focus Loss Detection"
            description="Detects when the browser window loses focus (e.g. switching to another app). Helps catch candidates who open reference materials."
            ruleKey="focusLoss"
            showThreshold
            thresholdLabel="Max allowed"
            thresholdUnit="events"
            showSeverity
            color="amber"
          />
          <RuleCard
            icon={Monitor}
            title="Screen & Session Recording"
            description="Records the candidate's screen session during the assessment. Requires candidate consent per data protection regulations."
            ruleKey="screenRecording"
            color="purple"
            tag="Enterprise"
          />
        </div>

        {/* ── Right Column ───────────────────────────────────── */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <ShieldAlert className="w-4 h-4 text-zinc-500" />
            <h2 className="text-base text-zinc-700">Content & Input Protection</h2>
          </div>

          <RuleCard
            icon={Copy}
            title="Copy-Paste Detection"
            description="Detects clipboard paste events within text-based questions. Critical for preventing candidates from pasting pre-written answers."
            ruleKey="copyPaste"
            showSeverity
            color="red"
            tag="Recommended"
          />
          <RuleCard
            icon={Settings2}
            title="Suspicious Typing Pattern Detection"
            description="Identifies unusually fast typing that may indicate the candidate is pasting text using keyboard shortcuts or macros."
            ruleKey="suspiciousTyping"
            showSeverity
            color="amber"
          />
          <RuleCard
            icon={Monitor}
            title="Device Lock (Single-Device Enforcement)"
            description="Prevents the same assessment link from being opened on multiple devices simultaneously. Stops account sharing between candidates."
            ruleKey="deviceLock"
            color="purple"
            tag="Enterprise"
          />

          <div className="flex items-center gap-2 mb-4 mt-6">
            <Clock className="w-4 h-4 text-zinc-500" />
            <h2 className="text-base text-zinc-700">Timer & Session Control</h2>
          </div>

          <RuleCard
            icon={Clock}
            title="Strict Timer Enforcement"
            description="Assessment automatically submits when time expires. Candidates cannot exceed the time limit under any circumstances."
            ruleKey="timeEnforcement"
            showThreshold
            thresholdLabel="Total duration"
            thresholdUnit="minutes"
            color="green"
            tag="Recommended"
          />
          <RuleCard
            icon={Eye}
            title="IP Address Tracking"
            description="Logs the IP address used during the assessment. Helps identify duplicate submissions or suspicious geographic patterns."
            ruleKey="ipTracking"
            color="zinc"
          />
        </div>
      </div>

      {/* ── Info Footer ────────────────────────────────────────── */}
      <div className="mt-8 p-5 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-4">
        <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-800 space-y-1">
          <div className="font-medium">About Anti-Cheat Detection</div>
          <p className="text-blue-700">
            Behavioral data is collected passively and displayed in the{" "}
            <Link to="/hr/behavioral-flags" className="underline hover:text-blue-900">Behavioral Analytics</Link>{" "}
            page. Each flag is a signal — not a verdict. HR reviewers are encouraged to examine
            flagged candidates holistically before making decisions. High-scoring candidates with
            minor flags may still be excellent hires.
          </p>
        </div>
      </div>

      {/* ── Warning ────────────────────────────────────────────── */}
      <div className="mt-4 p-5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-4">
        <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-amber-800">
          <span className="font-medium">Compliance Note:</span>{" "}
          Screen recording and device lock features may require explicit candidate consent under GDPR, CCPA,
          and other data protection regulations. Consult your legal team before enabling these features.
        </div>
      </div>
    </div>
  );
}

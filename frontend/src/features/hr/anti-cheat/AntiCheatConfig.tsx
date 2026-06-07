import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck, ShieldAlert, Eye, Shuffle, Clock,
  Monitor, ToggleLeft, ToggleRight, Save, Info, AlertTriangle,
  Settings2, Camera, Video, Zap,
} from "lucide-react";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { useToast } from "../../../app/components/Toast";

// ─── DTO — mirrors backend AntiCheatConfigDto exactly ─────────────────────────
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

const DEFAULTS: AntiCheatConfigDto = {
  timerEnforcement: true,
  randomizeQuestions: false,
  randomizeAnswers: false,
  tabSwitchDetection: true,
  focusLossDetection: true,
  trackTimePerQuestion: true,
  trackAnswerChanges: true,
  maxTabSwitches: 3,
  maxFocusLosses: 5,
  autoSubmitOnViolation: false,
  cameraDetectionEnabled: false,
  requireCameraOn: false,
  maxCameraViolations: 3,
};

const clamp = (n: number, min: number, max: number) =>
  Number.isNaN(n) ? min : Math.min(max, Math.max(min, n));

export default function AntiCheatConfig() {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [cfg, setCfg] = useState<AntiCheatConfigDto>(DEFAULTS);

  useEffect(() => {
    api.get<AntiCheatConfigDto>(ENDPOINTS.HR.ANTI_CHEAT)
      .then((dto) => { if (dto) setCfg({ ...DEFAULTS, ...dto }); })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const setBool = (key: keyof AntiCheatConfigDto) =>
    setCfg((p) => ({ ...p, [key]: !p[key] }));

  const setNum = (key: keyof AntiCheatConfigDto, value: number) =>
    setCfg((p) => ({ ...p, [key]: clamp(value, 0, 50) }));

  const anyDetection =
    cfg.tabSwitchDetection || cfg.focusLossDetection || cfg.cameraDetectionEnabled;

  const handleSave = async () => {
    setSaving(true);
    try {
      // Build the exact DTO shape, enforcing the backend validator's rules:
      //  • Max* must be 0 when its detection is disabled
      //  • RequireCameraOn must be true when CameraDetectionEnabled
      //  • AutoSubmitOnViolation requires at least one detection enabled
      const payload: AntiCheatConfigDto = {
        timerEnforcement: cfg.timerEnforcement,
        randomizeQuestions: cfg.randomizeQuestions,
        randomizeAnswers: cfg.randomizeAnswers,
        tabSwitchDetection: cfg.tabSwitchDetection,
        focusLossDetection: cfg.focusLossDetection,
        trackTimePerQuestion: cfg.trackTimePerQuestion,
        trackAnswerChanges: cfg.trackAnswerChanges,
        maxTabSwitches: cfg.tabSwitchDetection ? clamp(cfg.maxTabSwitches, 0, 50) : 0,
        maxFocusLosses: cfg.focusLossDetection ? clamp(cfg.maxFocusLosses, 0, 50) : 0,
        autoSubmitOnViolation: anyDetection ? cfg.autoSubmitOnViolation : false,
        cameraDetectionEnabled: cfg.cameraDetectionEnabled,
        requireCameraOn: cfg.cameraDetectionEnabled,
        maxCameraViolations: cfg.cameraDetectionEnabled ? clamp(cfg.maxCameraViolations, 0, 50) : 0,
      };

      const saved = await api.put<AntiCheatConfigDto>(ENDPOINTS.HR.ANTI_CHEAT, payload);
      setCfg({ ...DEFAULTS, ...(saved ?? payload) });
      showToast("Anti-cheat configuration saved", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  // ─── Reusable rule card: toggle + optional number limit ──────────────────────
  const RuleCard = ({
    icon: Icon,
    title,
    description,
    color = "blue",
    tag,
    enabled,
    onToggle,
    toggleDisabled = false,
    num,
  }: {
    icon: React.ElementType;
    title: string;
    description: string;
    color?: string;
    tag?: string;
    enabled: boolean;
    onToggle: () => void;
    toggleDisabled?: boolean;
    num?: { label: string; unit?: string; value: number; onChange: (v: number) => void };
  }) => {
    const colorMap: Record<string, string> = {
      blue: "bg-blue-100 text-blue-600",
      purple: "bg-purple-100 text-purple-600",
      red: "bg-red-100 text-red-600",
      amber: "bg-amber-100 text-amber-600",
      green: "bg-green-100 text-green-600",
      zinc: "bg-zinc-100 text-zinc-600",
    };

    return (
      <div className={`bg-white rounded-xl border-2 p-4 sm:p-5 transition-all min-w-0 ${
        enabled ? "border-zinc-200" : "border-zinc-100 opacity-60"
      }`}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${colorMap[color] || colorMap.blue}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h3 className="text-sm text-zinc-900">{title}</h3>
                {tag && (
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded-full">{tag}</span>
                )}
              </div>
              <p className="text-xs text-zinc-500 leading-relaxed">{description}</p>

              {enabled && num && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <label className="text-xs text-zinc-600">{num.label}:</label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={num.value}
                    onChange={(e) => num.onChange(parseInt(e.target.value, 10))}
                    className="w-20 max-w-full px-2 py-1 border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {num.unit && <span className="text-xs text-zinc-500">{num.unit}</span>}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onToggle}
            disabled={toggleDisabled}
            className={`flex-shrink-0 self-start transition-colors ${
              toggleDisabled ? "text-zinc-200 cursor-not-allowed"
              : enabled ? "text-blue-600" : "text-zinc-300"
            }`}
          >
            {enabled
              ? <ToggleRight className="w-9 h-9" />
              : <ToggleLeft className="w-9 h-9" />
            }
          </button>
        </div>
      </div>
    );
  };

  // Banner reflects how many protective rules are active.
  const protectionToggles = [
    cfg.timerEnforcement, cfg.randomizeQuestions, cfg.randomizeAnswers,
    cfg.tabSwitchDetection, cfg.focusLossDetection, cfg.trackTimePerQuestion,
    cfg.trackAnswerChanges, cfg.autoSubmitOnViolation, cfg.cameraDetectionEnabled,
  ];
  const totalCount = protectionToggles.length;
  const enabledCount = protectionToggles.filter(Boolean).length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-zinc-50 min-h-screen overflow-x-hidden">
      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="mb-8">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-2">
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
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <Link
              to="/hr/behavioral-flags"
              className="flex items-center justify-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-sm"
            >
              <Eye className="w-4 h-4" />
              View Flags
            </Link>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !loaded}
              className="flex items-center justify-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving…" : "Save Configuration"}
            </button>
          </div>
        </div>
      </div>

      {/* ── Status Banner ──────────────────────────────────────── */}
      <div className={`flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border mb-8 ${
        enabledCount >= 6 ? "bg-green-50 border-green-200" :
        enabledCount >= 3 ? "bg-amber-50 border-amber-200" :
        "bg-red-50 border-red-200"
      }`}>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
          enabledCount >= 6 ? "bg-green-600" : enabledCount >= 3 ? "bg-amber-500" : "bg-red-500"
        }`}>
          {enabledCount >= 6
            ? <ShieldCheck className="w-5 h-5 text-white" />
            : <ShieldAlert className="w-5 h-5 text-white" />
          }
        </div>
        <div className="flex-1 min-w-0">
          <div className={`text-sm ${enabledCount >= 6 ? "text-green-900" : enabledCount >= 3 ? "text-amber-900" : "text-red-900"}`}>
            <span className="font-medium">
              {enabledCount >= 6 ? "Strong Protection" : enabledCount >= 3 ? "Moderate Protection" : "Low Protection"}
            </span>
            {" — "}{enabledCount} of {totalCount} rules are active.{" "}
            {enabledCount < 6 && "Enable more rules to improve assessment integrity."}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {[...Array(totalCount)].map((_, i) => (
            <div
              key={i}
              className={`w-2.5 h-2.5 rounded-full ${i < enabledCount ? "bg-green-500" : "bg-zinc-200"}`}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8">
        {/* ── Left Column ────────────────────────────────────── */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <Shuffle className="w-4 h-4 text-zinc-500" />
            <h2 className="text-base text-zinc-700">Question & Answer Randomization</h2>
          </div>

          <RuleCard
            icon={Shuffle}
            title="Question Order Randomization"
            description="Presents questions in a different random order for each candidate. Eliminates the advantage of sharing answers between test-takers."
            color="blue"
            tag="Recommended"
            enabled={cfg.randomizeQuestions}
            onToggle={() => setBool("randomizeQuestions")}
          />
          <RuleCard
            icon={Shuffle}
            title="Answer Option Randomization"
            description="Randomizes the order of multiple-choice options per candidate. Prevents pattern-based guessing or copying from screenshots."
            color="blue"
            enabled={cfg.randomizeAnswers}
            onToggle={() => setBool("randomizeAnswers")}
          />

          <div className="flex flex-wrap items-center gap-2 mb-4 mt-6">
            <Camera className="w-4 h-4 text-zinc-500" />
            <h2 className="text-base text-zinc-700">Camera & Video Monitoring</h2>
          </div>

          <RuleCard
            icon={Video}
            title="Camera Monitoring"
            description="Requires the candidate's camera during the assessment and records face-detection violations (no face / multiple faces). Camera access is required to start the exam."
            color="purple"
            tag="Important"
            enabled={cfg.cameraDetectionEnabled}
            onToggle={() => setBool("cameraDetectionEnabled")}
            num={{
              label: "Max violations",
              unit: "events",
              value: cfg.maxCameraViolations,
              onChange: (v) => setNum("maxCameraViolations", v),
            }}
          />

          <div className="flex flex-wrap items-center gap-2 mb-4 mt-6">
            <Monitor className="w-4 h-4 text-zinc-500" />
            <h2 className="text-base text-zinc-700">Browser & Focus Monitoring</h2>
          </div>

          <RuleCard
            icon={Monitor}
            title="Tab Switching Detection"
            description="Detects when a candidate navigates away from the assessment tab. Each occurrence is logged; exceeding the limit is flagged for HR review."
            color="red"
            tag="High Impact"
            enabled={cfg.tabSwitchDetection}
            onToggle={() => setBool("tabSwitchDetection")}
            num={{
              label: "Max allowed",
              unit: "switches",
              value: cfg.maxTabSwitches,
              onChange: (v) => setNum("maxTabSwitches", v),
            }}
          />
          <RuleCard
            icon={Eye}
            title="Focus Loss Detection"
            description="Detects when the browser window loses focus (e.g. switching to another app). Helps catch candidates who open reference materials."
            color="amber"
            enabled={cfg.focusLossDetection}
            onToggle={() => setBool("focusLossDetection")}
            num={{
              label: "Max allowed",
              unit: "events",
              value: cfg.maxFocusLosses,
              onChange: (v) => setNum("maxFocusLosses", v),
            }}
          />
        </div>

        {/* ── Right Column ───────────────────────────────────── */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-zinc-500" />
            <h2 className="text-base text-zinc-700">Timer & Session Control</h2>
          </div>

          <RuleCard
            icon={Clock}
            title="Strict Timer Enforcement"
            description="Automatically submits the assessment when the time limit expires. The duration itself is set per assessment; this only enforces it."
            color="green"
            tag="Recommended"
            enabled={cfg.timerEnforcement}
            onToggle={() => setBool("timerEnforcement")}
          />
          <RuleCard
            icon={Zap}
            title="Auto-Submit on Violation"
            description="Automatically submits the attempt once a candidate exceeds a detection limit. Requires at least one detection rule (tab, focus, or camera) to be enabled."
            color="red"
            enabled={cfg.autoSubmitOnViolation}
            onToggle={() => setBool("autoSubmitOnViolation")}
            toggleDisabled={!anyDetection}
          />

          <div className="flex flex-wrap items-center gap-2 mb-4 mt-6">
            <Settings2 className="w-4 h-4 text-zinc-500" />
            <h2 className="text-base text-zinc-700">Activity Tracking</h2>
          </div>

          <RuleCard
            icon={Clock}
            title="Track Time Per Question"
            description="Records how long the candidate spends on each question. Surfaces unusually fast answers in the behavioral report."
            color="blue"
            enabled={cfg.trackTimePerQuestion}
            onToggle={() => setBool("trackTimePerQuestion")}
          />
          <RuleCard
            icon={Settings2}
            title="Track Answer Changes"
            description="Counts how often the candidate revises an answer. Frequent revisions can indicate uncertainty or external assistance."
            color="amber"
            enabled={cfg.trackAnswerChanges}
            onToggle={() => setBool("trackAnswerChanges")}
          />
        </div>
      </div>

      {/* ── Info Footer ────────────────────────────────────────── */}
      <div className="mt-8 p-4 sm:p-5 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-4">
        <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-800 space-y-1 min-w-0">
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
      <div className="mt-4 p-4 sm:p-5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-4">
        <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-amber-800 min-w-0">
          <span className="font-medium">Compliance Note:</span>{" "}
          Camera monitoring may require explicit candidate consent under GDPR, CCPA,
          and other data protection regulations. Consult your legal team before enabling it.
        </div>
      </div>
    </div>
  );
}

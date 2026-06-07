import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Save, Info } from "lucide-react";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { useToast } from "../../../app/components/Toast";
import type { ThresholdRules as ThresholdRulesDto } from "../../../types";

const DEFAULTS: ThresholdRulesDto = {
  minimumOverallScore: 70,
  minimumTechnicalScore: 70,
  minimumSoftSkillsScore: 60,
  maxAllowedTabSwitches: 3,
  maxAllowedFocusLosses: 3,
  autoQualify: true,
  autoReject: false,
  markForReview: true,
};

export default function ThresholdRules() {
  const { id = "" } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const [rules, setRules] = useState<ThresholdRulesDto>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get<ThresholdRulesDto>(ENDPOINTS.HR.THRESHOLD_RULES(id))
      .then((dto) => setRules({ ...DEFAULTS, ...dto }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const update = <K extends keyof ThresholdRulesDto>(k: K, v: ThresholdRulesDto[K]) =>
    setRules((prev) => ({ ...prev, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(ENDPOINTS.HR.THRESHOLD_RULES(id), rules);
      showToast("Threshold rules saved", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleApply = async () => {
    setApplying(true);
    try {
      await api.post(ENDPOINTS.HR.APPLY_THRESHOLDS(id));
      showToast("Thresholds applied to existing candidates", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Apply failed", "error");
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-sm text-zinc-500">Loading threshold rules…</div>;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <Link to={`/hr/campaigns/${id}`} className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Campaign
        </Link>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl text-zinc-900">Threshold Rules</h1>
            <p className="text-zinc-600 mt-1">Configure automatic filtering criteria for candidates</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <button onClick={handleApply} disabled={applying} className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors disabled:opacity-50">
              {applying ? "Applying…" : "Apply to existing"}
            </button>
            <button onClick={handleSave} disabled={saving} className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50">
              <Save className="w-4 h-4" />
              {saving ? "Saving…" : "Save Rules"}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-sm text-blue-900 mb-1">About Threshold Rules</h3>
              <p className="text-xs text-blue-700">
                Candidates must meet all threshold criteria to be automatically qualified. Adjust the sliders and choose the qualification / rejection action below.
              </p>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 min-w-0">
            <h2 className="text-lg text-zinc-900 mb-6">Overall Score Threshold</h2>
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-2">
                <label className="text-sm text-zinc-700">Minimum Overall Score</label>
                <span className="text-2xl text-zinc-900">{Math.round(rules.minimumOverallScore)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={rules.minimumOverallScore}
                onChange={(e) => update("minimumOverallScore", Number(e.target.value))}
                className="w-full"
              />
              <div className="flex items-center justify-between text-xs text-zinc-600 mt-1">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 min-w-0">
            <h2 className="text-lg text-zinc-900 mb-6">Section-Specific Thresholds</h2>
            <div className="space-y-6">
              <div className="border-b border-zinc-200 pb-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm text-zinc-900">Technical Score</h3>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-2">
                  <label className="text-sm text-zinc-700">Minimum Score</label>
                  <span className="text-xl text-zinc-900">{Math.round(rules.minimumTechnicalScore)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={rules.minimumTechnicalScore}
                  onChange={(e) => update("minimumTechnicalScore", Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm text-zinc-900">Soft Skills Score</h3>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-2">
                  <label className="text-sm text-zinc-700">Minimum Score</label>
                  <span className="text-xl text-zinc-900">{Math.round(rules.minimumSoftSkillsScore)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={rules.minimumSoftSkillsScore}
                  onChange={(e) => update("minimumSoftSkillsScore", Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 min-w-0">
            <h2 className="text-lg text-zinc-900 mb-6">Behavioral Thresholds</h2>
            <div className="space-y-6">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-3">
                  <div>
                    <h3 className="text-sm text-zinc-900">Maximum Tab Switches</h3>
                    <p className="text-xs text-zinc-600 mt-1">Flag candidates who switch tabs too often</p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-2">
                  <label className="text-sm text-zinc-700">Maximum Allowed</label>
                  <span className="text-xl text-zinc-900">{rules.maxAllowedTabSwitches}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20}
                  value={rules.maxAllowedTabSwitches}
                  onChange={(e) => update("maxAllowedTabSwitches", Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-3">
                  <div>
                    <h3 className="text-sm text-zinc-900">Maximum Focus Losses</h3>
                    <p className="text-xs text-zinc-600 mt-1">Window-blur events during the assessment</p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-2">
                  <label className="text-sm text-zinc-700">Maximum Allowed</label>
                  <span className="text-xl text-zinc-900">{rules.maxAllowedFocusLosses}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20}
                  value={rules.maxAllowedFocusLosses}
                  onChange={(e) => update("maxAllowedFocusLosses", Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 min-w-0">
            <h2 className="text-lg text-zinc-900 mb-4">Current Rules</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3 py-2 border-b border-zinc-100">
                <span className="text-zinc-600">Overall Score</span>
                <span className="text-zinc-900">≥ {Math.round(rules.minimumOverallScore)}%</span>
              </div>
              <div className="flex items-center justify-between gap-3 py-2 border-b border-zinc-100">
                <span className="text-zinc-600">Technical Score</span>
                <span className="text-zinc-900">≥ {Math.round(rules.minimumTechnicalScore)}%</span>
              </div>
              <div className="flex items-center justify-between gap-3 py-2 border-b border-zinc-100">
                <span className="text-zinc-600">Soft Skills Score</span>
                <span className="text-zinc-900">≥ {Math.round(rules.minimumSoftSkillsScore)}%</span>
              </div>
              <div className="flex items-center justify-between gap-3 py-2 border-b border-zinc-100">
                <span className="text-zinc-600">Tab Switches</span>
                <span className="text-zinc-900">≤ {rules.maxAllowedTabSwitches}</span>
              </div>
              <div className="flex items-center justify-between gap-3 py-2">
                <span className="text-zinc-600">Focus Losses</span>
                <span className="text-zinc-900">≤ {rules.maxAllowedFocusLosses}</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 min-w-0">
            <h2 className="text-lg text-zinc-900 mb-4">Qualification Action</h2>
            <div className="space-y-3">
              <label className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer border-2 ${rules.autoQualify ? "border-blue-600 bg-blue-50" : "border-zinc-300 hover:bg-zinc-50"}`}>
                <input type="radio" name="qualify" checked={rules.autoQualify} onChange={() => { update("autoQualify", true); update("markForReview", false); }} className="mt-0.5" />
                <div>
                  <div className="text-sm text-zinc-900">Auto-qualify</div>
                  <div className="text-xs text-zinc-600 mt-1">Automatically mark candidates who meet all thresholds as qualified</div>
                </div>
              </label>
              <label className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer border ${rules.markForReview && !rules.autoQualify ? "border-blue-600 bg-blue-50" : "border-zinc-300 hover:bg-zinc-50"}`}>
                <input type="radio" name="qualify" checked={!rules.autoQualify && Boolean(rules.markForReview)} onChange={() => { update("autoQualify", false); update("markForReview", true); }} className="mt-0.5" />
                <div>
                  <div className="text-sm text-zinc-900">Mark for review</div>
                  <div className="text-xs text-zinc-600 mt-1">Flag candidates for manual review before qualification</div>
                </div>
              </label>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 min-w-0">
            <h2 className="text-lg text-zinc-900 mb-4">Rejection Action</h2>
            <div className="space-y-3">
              <label className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer border-2 ${!rules.autoReject ? "border-blue-600 bg-blue-50" : "border-zinc-300 hover:bg-zinc-50"}`}>
                <input type="radio" name="reject" checked={!rules.autoReject} onChange={() => update("autoReject", false)} className="mt-0.5" />
                <div>
                  <div className="text-sm text-zinc-900">Mark for review</div>
                  <div className="text-xs text-zinc-600 mt-1">Flag candidates who don't meet thresholds for manual review</div>
                </div>
              </label>
              <label className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer border ${rules.autoReject ? "border-blue-600 bg-blue-50" : "border-zinc-300 hover:bg-zinc-50"}`}>
                <input type="radio" name="reject" checked={rules.autoReject} onChange={() => update("autoReject", true)} className="mt-0.5" />
                <div>
                  <div className="text-sm text-zinc-900">Auto-reject</div>
                  <div className="text-xs text-zinc-600 mt-1">Automatically reject candidates who don't meet thresholds</div>
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

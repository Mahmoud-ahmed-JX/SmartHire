import { Link } from "react-router-dom";
import { ArrowLeft, Plus, Save, Info } from "lucide-react";

export default function ThresholdRules() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <Link to="/hr/campaigns/1" className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Campaign
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl text-zinc-900">Threshold Rules</h1>
            <p className="text-zinc-600 mt-1">Configure automatic filtering criteria for candidates</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Save className="w-4 h-4" />
            Save Rules
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-sm text-blue-900 mb-1">About Threshold Rules</h3>
              <p className="text-xs text-blue-700">
                Candidates must meet all threshold criteria to be automatically qualified. Candidates who don't meet the thresholds will be marked for review or rejected based on your settings.
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-6">Overall Score Threshold</h2>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm text-zinc-700">Minimum Overall Score</label>
                  <span className="text-2xl text-zinc-900">85%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  defaultValue="85"
                  className="w-full"
                />
                <div className="flex items-center justify-between text-xs text-zinc-600 mt-1">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg text-zinc-900">Section-Specific Thresholds</h2>
              <button className="flex items-center gap-2 px-3 py-1.5 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-sm">
                <Plus className="w-4 h-4" />
                Add Rule
              </button>
            </div>

            <div className="space-y-6">
              <div className="border-b border-zinc-200 pb-6">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm text-zinc-900">Technical Score</h3>
                    <p className="text-xs text-zinc-600 mt-1">All technical sections combined</p>
                  </div>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span className="text-sm text-zinc-700">Enabled</span>
                  </label>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-zinc-700">Minimum Score</label>
                    <span className="text-xl text-zinc-900">80%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    defaultValue="80"
                    className="w-full"
                  />
                </div>
              </div>

              <div className="border-b border-zinc-200 pb-6">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm text-zinc-900">Soft Skills Score</h3>
                    <p className="text-xs text-zinc-600 mt-1">Communication and teamwork</p>
                  </div>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span className="text-sm text-zinc-700">Enabled</span>
                  </label>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-zinc-700">Minimum Score</label>
                    <span className="text-xl text-zinc-900">60%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    defaultValue="60"
                    className="w-full"
                  />
                </div>
              </div>

              <div className="pb-6">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm text-zinc-900">React & Component Design</h3>
                    <p className="text-xs text-zinc-600 mt-1">Critical section requirement</p>
                  </div>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" className="rounded" />
                    <span className="text-sm text-zinc-700">Enabled</span>
                  </label>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-zinc-700">Minimum Score</label>
                    <span className="text-xl text-zinc-900">75%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    defaultValue="75"
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-6">Behavioral Thresholds</h2>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm text-zinc-900">Maximum Tab Switches</h3>
                    <p className="text-xs text-zinc-600 mt-1">Flag candidates who switch tabs too often</p>
                  </div>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span className="text-sm text-zinc-700">Enabled</span>
                  </label>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-zinc-700">Maximum Allowed</label>
                    <span className="text-xl text-zinc-900">5</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    defaultValue="5"
                    className="w-full"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm text-zinc-900">Maximum Answer Changes</h3>
                    <p className="text-xs text-zinc-600 mt-1">Unusual revision patterns</p>
                  </div>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" className="rounded" />
                    <span className="text-sm text-zinc-700">Enabled</span>
                  </label>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-zinc-700">Maximum Allowed</label>
                    <span className="text-xl text-zinc-900">30</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    defaultValue="30"
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Current Rules</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-zinc-100">
                <span className="text-zinc-600">Overall Score</span>
                <span className="text-zinc-900">≥ 85%</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-zinc-100">
                <span className="text-zinc-600">Technical Score</span>
                <span className="text-zinc-900">≥ 80%</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-zinc-100">
                <span className="text-zinc-600">Soft Skills Score</span>
                <span className="text-zinc-900">≥ 60%</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-zinc-600">Tab Switches</span>
                <span className="text-zinc-900">≤ 5</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Qualification Action</h2>
            <div className="space-y-3">
              <label className="flex items-start gap-3 p-3 border-2 border-blue-600 bg-blue-50 rounded-lg cursor-pointer">
                <input type="radio" name="action" defaultChecked className="mt-0.5" />
                <div>
                  <div className="text-sm text-zinc-900">Auto-qualify</div>
                  <div className="text-xs text-zinc-600 mt-1">
                    Automatically mark candidates who meet all thresholds as qualified
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 border border-zinc-300 rounded-lg cursor-pointer hover:bg-zinc-50">
                <input type="radio" name="action" className="mt-0.5" />
                <div>
                  <div className="text-sm text-zinc-900">Mark for review</div>
                  <div className="text-xs text-zinc-600 mt-1">
                    Flag candidates for manual review before qualification
                  </div>
                </div>
              </label>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Rejection Action</h2>
            <div className="space-y-3">
              <label className="flex items-start gap-3 p-3 border-2 border-blue-600 bg-blue-50 rounded-lg cursor-pointer">
                <input type="radio" name="reject" defaultChecked className="mt-0.5" />
                <div>
                  <div className="text-sm text-zinc-900">Mark for review</div>
                  <div className="text-xs text-zinc-600 mt-1">
                    Flag candidates who don't meet thresholds for manual review
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 border border-zinc-300 rounded-lg cursor-pointer hover:bg-zinc-50">
                <input type="radio" name="reject" className="mt-0.5" />
                <div>
                  <div className="text-sm text-zinc-900">Auto-reject</div>
                  <div className="text-xs text-zinc-600 mt-1">
                    Automatically reject candidates who don't meet thresholds
                  </div>
                </div>
              </label>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl">
            <h3 className="text-sm text-amber-900 mb-2">Expected Impact</h3>
            <p className="text-xs text-amber-700 mb-3">
              Based on current thresholds, approximately 15% of candidates will automatically qualify.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

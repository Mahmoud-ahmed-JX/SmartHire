import {
  ArrowRight,
  ArrowLeft,
  Save,
  Zap,
  Shield,
  Eye,
  TrendingUp,
} from "lucide-react";
import { AssessmentData } from "../AssessmentBuilder";

interface RulesSettingsProps {
  data: AssessmentData;
  updateData: (updates: Partial<AssessmentData>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export default function RulesSettings({
  data,
  updateData,
  onNext,
  onPrev,
}: RulesSettingsProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl text-zinc-900 mb-2">Rules & Settings</h2>
        <p className="text-zinc-600">
          Configure assessment logic, thresholds, and anti-cheating features
        </p>
      </div>

      {/* Adaptive Testing */}
      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <div className="flex items-start gap-4">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-purple-50">
            <Zap className="w-5 h-5 text-purple-600" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-zinc-900 mb-1">Adaptive Testing</h3>
                <p className="text-sm text-zinc-600">
                  Adjust question difficulty based on candidate performance
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={data.adaptiveTesting}
                  onChange={(e) =>
                    updateData({ adaptiveTesting: e.target.checked })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {data.adaptiveTesting && (
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <p className="text-xs text-purple-900 mb-2">
                  <strong>How it works:</strong>
                </p>
                <ul className="text-xs text-purple-800 space-y-1 list-disc list-inside">
                  <li>Starts with medium difficulty questions</li>
                  <li>If candidate answers correctly → harder questions</li>
                  <li>If candidate struggles → easier questions</li>
                  <li>Provides more accurate skill assessment</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Threshold Rules */}
      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <div className="flex items-start gap-4 mb-6">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-green-50">
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <h3 className="text-zinc-900 mb-1">Threshold Rules</h3>
            <p className="text-sm text-zinc-600">
              Define minimum scores for automatic pass/fail evaluation
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm text-zinc-700">
                Overall Score (%)
              </label>
              <span className="text-sm text-zinc-900">
                {data.thresholds.overall}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={data.thresholds.overall}
              onChange={(e) =>
                updateData({
                  thresholds: {
                    ...data.thresholds,
                    overall: parseInt(e.target.value),
                  },
                })
              }
              className="w-full h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer slider-thumb"
            />
            <div className="flex justify-between text-xs text-zinc-500 mt-1">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm text-zinc-700">
                Technical Score (%)
              </label>
              <span className="text-sm text-zinc-900">
                {data.thresholds.technical}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={data.thresholds.technical}
              onChange={(e) =>
                updateData({
                  thresholds: {
                    ...data.thresholds,
                    technical: parseInt(e.target.value),
                  },
                })
              }
              className="w-full h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer slider-thumb"
            />
            <div className="flex justify-between text-xs text-zinc-500 mt-1">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm text-zinc-700">
                Soft Skills Score (%)
              </label>
              <span className="text-sm text-zinc-900">
                {data.thresholds.softSkills}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={data.thresholds.softSkills}
              onChange={(e) =>
                updateData({
                  thresholds: {
                    ...data.thresholds,
                    softSkills: parseInt(e.target.value),
                  },
                })
              }
              className="w-full h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer slider-thumb"
            />
            <div className="flex justify-between text-xs text-zinc-500 mt-1">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Anti-Cheating Settings */}
      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <div className="flex items-start gap-4 mb-6">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-red-50">
            <Shield className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h3 className="text-zinc-900 mb-1">Anti-Cheating Settings</h3>
            <p className="text-sm text-zinc-600">
              Enable features to maintain assessment integrity
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <label className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:bg-zinc-50 cursor-pointer transition-colors">
            <div>
              <div className="text-sm text-zinc-900 mb-1">
                Timer Enforcement
              </div>
              <div className="text-xs text-zinc-600">
                Strictly enforce time limits per section
              </div>
            </div>
            <input
              type="checkbox"
              checked={data.antiCheat.timerEnforcement}
              onChange={(e) =>
                updateData({
                  antiCheat: {
                    ...data.antiCheat,
                    timerEnforcement: e.target.checked,
                  },
                })
              }
              className="w-4 h-4 text-blue-600 border-zinc-300 rounded focus:ring-blue-500"
            />
          </label>

          <label className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:bg-zinc-50 cursor-pointer transition-colors">
            <div>
              <div className="text-sm text-zinc-900 mb-1">
                Randomize Questions
              </div>
              <div className="text-xs text-zinc-600">
                Show questions in random order
              </div>
            </div>
            <input
              type="checkbox"
              checked={data.antiCheat.randomizeQuestions}
              onChange={(e) =>
                updateData({
                  antiCheat: {
                    ...data.antiCheat,
                    randomizeQuestions: e.target.checked,
                  },
                })
              }
              className="w-4 h-4 text-blue-600 border-zinc-300 rounded focus:ring-blue-500"
            />
          </label>

          <label className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:bg-zinc-50 cursor-pointer transition-colors">
            <div>
              <div className="text-sm text-zinc-900 mb-1">
                Randomize Answers
              </div>
              <div className="text-xs text-zinc-600">
                Shuffle answer options for each candidate
              </div>
            </div>
            <input
              type="checkbox"
              checked={data.antiCheat.randomizeAnswers}
              onChange={(e) =>
                updateData({
                  antiCheat: {
                    ...data.antiCheat,
                    randomizeAnswers: e.target.checked,
                  },
                })
              }
              className="w-4 h-4 text-blue-600 border-zinc-300 rounded focus:ring-blue-500"
            />
          </label>

          <label className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:bg-zinc-50 cursor-pointer transition-colors">
            <div>
              <div className="text-sm text-zinc-900 mb-1">
                Tab Switch Detection
              </div>
              <div className="text-xs text-zinc-600">
                Flag when candidates switch browser tabs
              </div>
            </div>
            <input
              type="checkbox"
              checked={data.antiCheat.tabSwitchDetection}
              onChange={(e) =>
                updateData({
                  antiCheat: {
                    ...data.antiCheat,
                    tabSwitchDetection: e.target.checked,
                  },
                })
              }
              className="w-4 h-4 text-blue-600 border-zinc-300 rounded focus:ring-blue-500"
            />
          </label>
        </div>
      </div>

      {/* Behavior Tracking */}
      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <div className="flex items-start gap-4 mb-6">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-50">
            <Eye className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-zinc-900 mb-1">Behavior Tracking</h3>
            <p className="text-sm text-zinc-600">
              Collect behavioral data for analytics and insights
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <label className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:bg-zinc-50 cursor-pointer transition-colors">
            <div>
              <div className="text-sm text-zinc-900 mb-1">
                Track Time Per Question
              </div>
              <div className="text-xs text-zinc-600">
                Record how long candidates spend on each question
              </div>
            </div>
            <input
              type="checkbox"
              checked={data.behaviorTracking.timePerQuestion}
              onChange={(e) =>
                updateData({
                  behaviorTracking: {
                    ...data.behaviorTracking,
                    timePerQuestion: e.target.checked,
                  },
                })
              }
              className="w-4 h-4 text-blue-600 border-zinc-300 rounded focus:ring-blue-500"
            />
          </label>

          <label className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:bg-zinc-50 cursor-pointer transition-colors">
            <div>
              <div className="text-sm text-zinc-900 mb-1">
                Track Answer Changes
              </div>
              <div className="text-xs text-zinc-600">
                Count how many times candidates change their answers
              </div>
            </div>
            <input
              type="checkbox"
              checked={data.behaviorTracking.answerChanges}
              onChange={(e) =>
                updateData({
                  behaviorTracking: {
                    ...data.behaviorTracking,
                    answerChanges: e.target.checked,
                  },
                })
              }
              className="w-4 h-4 text-blue-600 border-zinc-300 rounded focus:ring-blue-500"
            />
          </label>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-4">
        <button
          onClick={onPrev}
          className="flex items-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous Step
        </button>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors">
            <Save className="w-4 h-4" />
            Save Draft
          </button>

          <button
            onClick={onNext}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Continue to Review
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

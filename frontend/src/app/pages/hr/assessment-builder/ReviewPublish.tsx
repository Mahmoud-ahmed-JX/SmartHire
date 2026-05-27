import { useState } from "react";
import {
  ArrowLeft,
  Edit,
  CheckCircle2,
  AlertCircle,
  FileText,
  Layers,
  Settings,
  TrendingUp,
  Clock,
} from "lucide-react";
import { AssessmentData } from "../AssessmentBuilder";
import { Link, useNavigate } from "react-router-dom";

interface ReviewPublishProps {
  data: AssessmentData;
  onPrev: () => void;
  onEdit: (stepId: number) => void;
}

export default function ReviewPublish({
  data,
  onPrev,
  onEdit,
}: ReviewPublishProps) {
  const navigate = useNavigate();
  const [publishing, setPublishing] = useState(false);

  const totalQuestions = data.sections.reduce(
    (sum, s) => sum + s.questions.length,
    0
  );
  const totalDuration = data.sections.reduce(
    (sum, s) => sum + (s.timeLimit || 0),
    0
  );
  const totalWeight = data.sections.reduce((sum, s) => sum + s.weight, 0);

  const handlePublish = async () => {
    setPublishing(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setPublishing(false);
    navigate("/hr/campaigns/1");
  };

  const handleSaveDraft = () => {
    alert("Assessment saved as draft");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl text-zinc-900 mb-2">Review & Publish</h2>
        <p className="text-zinc-600">
          Review your assessment configuration before publishing
        </p>
      </div>

      {/* Status Banner */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
          <div>
            <h3 className="text-sm text-green-900 mb-1">
              Assessment is ready to publish
            </h3>
            <p className="text-xs text-green-700">
              All required fields are complete. You can publish now or save as draft.
            </p>
          </div>
        </div>
      </div>

      {/* Basic Information Card */}
      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-50">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="text-zinc-900">Basic Information</h3>
          </div>
          <button
            onClick={() => onEdit(1)}
            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
          >
            <Edit className="w-4 h-4" />
            Edit
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="text-xs text-zinc-500">Assessment Name</span>
            <p className="text-sm text-zinc-900 mt-1">{data.name}</p>
          </div>
          <div>
            <span className="text-xs text-zinc-500">Related Job/Campaign</span>
            <p className="text-sm text-zinc-900 mt-1">
              {data.jobCampaignId === "1"
                ? "Senior Frontend Developer"
                : `Campaign ${data.jobCampaignId}`}
            </p>
          </div>
          <div>
            <span className="text-xs text-zinc-500">Total Duration</span>
            <p className="text-sm text-zinc-900 mt-1">{data.duration} minutes</p>
          </div>
          <div>
            <span className="text-xs text-zinc-500">Difficulty Level</span>
            <p className="text-sm text-zinc-900 mt-1 capitalize">
              {data.difficulty}
            </p>
          </div>
          <div className="col-span-2">
            <span className="text-xs text-zinc-500">Description</span>
            <p className="text-sm text-zinc-900 mt-1">{data.description}</p>
          </div>
          {data.instructions && (
            <div className="col-span-2">
              <span className="text-xs text-zinc-500">
                Instructions for Candidates
              </span>
              <p className="text-sm text-zinc-900 mt-1">{data.instructions}</p>
            </div>
          )}
        </div>
      </div>

      {/* Sections Breakdown Card */}
      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-purple-50">
              <Layers className="w-5 h-5 text-purple-600" />
            </div>
            <h3 className="text-zinc-900">Sections Breakdown</h3>
          </div>
          <button
            onClick={() => onEdit(2)}
            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
          >
            <Edit className="w-4 h-4" />
            Edit
          </button>
        </div>

        <div className="space-y-3">
          {data.sections.map((section, index) => (
            <div
              key={section.id}
              className="flex items-center gap-4 p-3 border border-zinc-200 rounded-lg"
            >
              <div className="flex items-center justify-center w-8 h-8 rounded bg-zinc-100 text-zinc-700 text-sm">
                {index + 1}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm text-zinc-900">{section.name}</span>
                  <span
                    className={`px-2 py-0.5 text-xs rounded ${
                      section.type === "technical"
                        ? "bg-blue-50 text-blue-700"
                        : section.type === "soft-skills"
                        ? "bg-purple-50 text-purple-700"
                        : "bg-green-50 text-green-700"
                    }`}
                  >
                    {section.type === "soft-skills" ? "Soft Skills" : section.type}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-zinc-600">
                  <span>{section.questions.length} questions</span>
                  <span>·</span>
                  <span>{section.weight}% weight</span>
                  <span>·</span>
                  <span>
                    {section.timeLimit ? `${section.timeLimit} min` : "No limit"}
                  </span>
                  <span>·</span>
                  <span className="capitalize">{section.difficulty}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-zinc-200">
          <div className="text-center">
            <p className="text-2xl text-zinc-900">{data.sections.length}</p>
            <p className="text-xs text-zinc-600 mt-1">Total Sections</p>
          </div>
          <div className="text-center">
            <p className="text-2xl text-zinc-900">{totalQuestions}</p>
            <p className="text-xs text-zinc-600 mt-1">Total Questions</p>
          </div>
          <div className="text-center">
            <p className="text-2xl text-zinc-900">{totalDuration} min</p>
            <p className="text-xs text-zinc-600 mt-1">Estimated Duration</p>
          </div>
        </div>
      </div>

      {/* Rules & Settings Card */}
      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-green-50">
              <Settings className="w-5 h-5 text-green-600" />
            </div>
            <h3 className="text-zinc-900">Rules & Settings</h3>
          </div>
          <button
            onClick={() => onEdit(4)}
            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
          >
            <Edit className="w-4 h-4" />
            Edit
          </button>
        </div>

        <div className="space-y-4">
          {/* Adaptive Testing */}
          <div className="flex items-center justify-between p-3 bg-zinc-50 rounded-lg">
            <span className="text-sm text-zinc-700">Adaptive Testing</span>
            <span
              className={`text-xs px-2 py-1 rounded ${
                data.adaptiveTesting
                  ? "bg-green-100 text-green-700"
                  : "bg-zinc-200 text-zinc-600"
              }`}
            >
              {data.adaptiveTesting ? "Enabled" : "Disabled"}
            </span>
          </div>

          {/* Thresholds */}
          <div className="p-3 bg-zinc-50 rounded-lg">
            <p className="text-sm text-zinc-700 mb-3">Score Thresholds</p>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <p className="text-xs text-zinc-600">Overall</p>
                <p className="text-sm text-zinc-900">{data.thresholds.overall}%</p>
              </div>
              <div>
                <p className="text-xs text-zinc-600">Technical</p>
                <p className="text-sm text-zinc-900">
                  {data.thresholds.technical}%
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-600">Soft Skills</p>
                <p className="text-sm text-zinc-900">
                  {data.thresholds.softSkills}%
                </p>
              </div>
            </div>
          </div>

          {/* Anti-Cheat Features */}
          <div className="p-3 bg-zinc-50 rounded-lg">
            <p className="text-sm text-zinc-700 mb-2">Anti-Cheat Features</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Timer Enforcement", value: data.antiCheat.timerEnforcement },
                {
                  label: "Randomize Questions",
                  value: data.antiCheat.randomizeQuestions,
                },
                {
                  label: "Randomize Answers",
                  value: data.antiCheat.randomizeAnswers,
                },
                {
                  label: "Tab Switch Detection",
                  value: data.antiCheat.tabSwitchDetection,
                },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  {item.value ? (
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border-2 border-zinc-300" />
                  )}
                  <span className="text-xs text-zinc-700">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Behavior Tracking */}
          <div className="p-3 bg-zinc-50 rounded-lg">
            <p className="text-sm text-zinc-700 mb-2">Behavior Tracking</p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                {data.behaviorTracking.timePerQuestion ? (
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                ) : (
                  <div className="w-4 h-4 rounded-full border-2 border-zinc-300" />
                )}
                <span className="text-xs text-zinc-700">Time Per Question</span>
              </div>
              <div className="flex items-center gap-2">
                {data.behaviorTracking.answerChanges ? (
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                ) : (
                  <div className="w-4 h-4 rounded-full border-2 border-zinc-300" />
                )}
                <span className="text-xs text-zinc-700">Answer Changes</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Weight Validation */}
      {totalWeight !== 100 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
            <div>
              <h3 className="text-sm text-amber-900 mb-1">
                Weight Distribution Warning
              </h3>
              <p className="text-xs text-amber-700">
                Total section weights should equal 100%. Current total: {totalWeight}%
              </p>
            </div>
          </div>
        </div>
      )}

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
          <button
            onClick={handleSaveDraft}
            className="flex items-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors"
          >
            Save as Draft
          </button>

          <button
            onClick={handlePublish}
            disabled={publishing || totalWeight !== 100}
            className="flex items-center gap-2 px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {publishing ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Publishing...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                Publish Assessment
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

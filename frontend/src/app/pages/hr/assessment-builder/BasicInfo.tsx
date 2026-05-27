import { ArrowRight, Save, Info } from "lucide-react";
import { AssessmentData } from "../AssessmentBuilder";

interface BasicInfoProps {
  data: AssessmentData;
  updateData: (updates: Partial<AssessmentData>) => void;
  onNext: () => void;
}

export default function BasicInfo({ data, updateData, onNext }: BasicInfoProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (data.name && data.description) {
      onNext();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl text-zinc-900 mb-2">Basic Information</h2>
        <p className="text-zinc-600">
          Set up the core details of your assessment
        </p>
      </div>

      {/* Helper Tip */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-blue-900 mb-1">
            <strong>Getting Started</strong>
          </p>
          <p className="text-xs text-blue-700">
            Start by defining the basic details of your assessment. You'll be able to add sections, questions, and configure rules in the following steps.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl border border-zinc-200 p-6 space-y-5">
          {/* Assessment Name */}
          <div>
            <label className="block text-sm text-zinc-700 mb-2">
              Assessment Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={data.name}
              onChange={(e) => updateData({ name: e.target.value })}
              placeholder="e.g., Senior Frontend Developer Assessment"
              className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Job/Campaign Selection */}
          <div>
            <label className="block text-sm text-zinc-700 mb-2">
              Related to Job/Campaign <span className="text-red-500">*</span>
            </label>
            <select
              value={data.jobCampaignId}
              onChange={(e) => updateData({ jobCampaignId: e.target.value })}
              className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="1">Senior Frontend Developer</option>
              <option value="2">Full Stack Engineer</option>
              <option value="3">Backend Developer</option>
              <option value="4">DevOps Engineer</option>
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm text-zinc-700 mb-2">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={data.description}
              onChange={(e) => updateData({ description: e.target.value })}
              placeholder="Describe the purpose and scope of this assessment..."
              rows={4}
              className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              required
            />
            <p className="text-xs text-zinc-500 mt-1">
              This will be shown to candidates before they start
            </p>
          </div>

          {/* Duration and Difficulty */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-zinc-700 mb-2">
                Total Duration (minutes)
              </label>
              <input
                type="number"
                value={data.duration}
                onChange={(e) =>
                  updateData({ duration: parseInt(e.target.value) || 60 })
                }
                min="15"
                max="300"
                className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-700 mb-2">
                Overall Difficulty
              </label>
              <select
                value={data.difficulty}
                onChange={(e) =>
                  updateData({
                    difficulty: e.target.value as "easy" | "medium" | "hard",
                  })
                }
                className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          {/* Instructions for Candidates */}
          <div>
            <label className="block text-sm text-zinc-700 mb-2">
              Instructions for Candidates
            </label>
            <textarea
              value={data.instructions}
              onChange={(e) => updateData({ instructions: e.target.value })}
              placeholder="Enter any special instructions or guidelines for candidates..."
              rows={5}
              className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <p className="text-xs text-zinc-500 mt-1">
              Include any specific rules, tips, or requirements
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            className="flex items-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors"
          >
            <Save className="w-4 h-4" />
            Save Draft
          </button>

          <button
            type="submit"
            disabled={!data.name || !data.description}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue to Sections
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
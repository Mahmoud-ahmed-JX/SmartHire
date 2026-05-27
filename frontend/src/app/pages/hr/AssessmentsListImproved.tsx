import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Filter, MoreVertical, Copy, Edit2, Trash2, Eye, FileText, Clock, Briefcase, CheckCircle2, TrendingUp, Layout } from "lucide-react";

const assessments = [
  {
    id: 1,
    name: "Frontend Developer Assessment",
    linkedTo: "Senior Frontend Developer",
    campaignId: 1,
    status: "published",
    questions: 45,
    sections: 3,
    duration: 90,
    lastUpdated: "2026-04-15",
    difficulty: "medium",
    completions: 87,
    avgScore: 76,
  },
  {
    id: 2,
    name: "React Specialist Test",
    linkedTo: "React Developer",
    campaignId: 2,
    status: "published",
    questions: 35,
    sections: 2,
    duration: 60,
    lastUpdated: "2026-04-12",
    difficulty: "hard",
    completions: 52,
    avgScore: 68,
  },
  {
    id: 3,
    name: "Product Manager Assessment",
    linkedTo: "Product Manager",
    campaignId: 2,
    status: "published",
    questions: 40,
    sections: 4,
    duration: 75,
    lastUpdated: "2026-04-10",
    difficulty: "medium",
    completions: 64,
    avgScore: 82,
  },
  {
    id: 4,
    name: "Full Stack Engineer Test",
    linkedTo: null,
    campaignId: null,
    status: "draft",
    questions: 50,
    sections: 4,
    duration: 120,
    lastUpdated: "2026-04-20",
    difficulty: "hard",
    completions: 0,
    avgScore: 0,
  },
];

export default function AssessmentsListImproved() {
  const [showCreateModal, setShowCreateModal] = useState(false);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header with CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl text-zinc-900">Assessments</h1>
          <p className="text-sm sm:text-base text-zinc-600 mt-1">Create, manage, and reuse assessments across campaigns</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Create Assessment
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">24</div>
              <div className="text-xs text-zinc-600">Total</div>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">18</div>
              <div className="text-xs text-zinc-600">Published</div>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">15</div>
              <div className="text-xs text-zinc-600">Linked</div>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">76%</div>
              <div className="text-xs text-zinc-600">Avg Score</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-xl border border-zinc-200 mb-6">
        <div className="p-4 border-b border-zinc-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search assessments by name or topic..."
              className="w-full pl-10 pr-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-2">
            <select className="px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option>All Status</option>
              <option>Published</option>
              <option>Draft</option>
            </select>
            <select className="px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option>All Types</option>
              <option>Linked</option>
              <option>Standalone</option>
            </select>
          </div>
        </div>

        {/* Assessment Cards */}
        <div className="divide-y divide-zinc-100">
          {assessments.map((assessment) => (
            <div
              key={assessment.id}
              className="p-4 sm:p-6 hover:bg-zinc-50 transition-colors"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <Link
                      to={`/hr/assessments/${assessment.id}`}
                      className="text-base sm:text-lg text-zinc-900 hover:text-blue-600"
                    >
                      {assessment.name}
                    </Link>
                    <span
                      className={`px-2 py-1 text-xs rounded whitespace-nowrap ${
                        assessment.status === "published"
                          ? "bg-green-50 text-green-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {assessment.status === "published" ? "Published" : "Draft"}
                    </span>
                    <span className="px-2 py-1 text-xs bg-blue-50 text-blue-700 rounded whitespace-nowrap">
                      {assessment.difficulty.charAt(0).toUpperCase() + assessment.difficulty.slice(1)}
                    </span>
                  </div>

                  {assessment.linkedTo && (
                    <Link
                      to={`/hr/campaigns/${assessment.campaignId}`}
                      className="text-sm text-blue-600 hover:text-blue-700 mb-3 inline-block"
                    >
                      Linked to: {assessment.linkedTo}
                    </Link>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-3">
                    <div>
                      <div className="text-xs text-zinc-500">Questions</div>
                      <div className="text-sm text-zinc-900">{assessment.questions}</div>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-500">Sections</div>
                      <div className="text-sm text-zinc-900">{assessment.sections}</div>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-500">Duration</div>
                      <div className="text-sm text-zinc-900">{assessment.duration} min</div>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-500">Completions</div>
                      <div className="text-sm text-zinc-900">{assessment.completions}</div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    className="p-2 hover:bg-zinc-100 rounded-lg transition-colors"
                    title="Preview"
                  >
                    <Eye className="w-4 h-4 text-zinc-600" />
                  </button>
                  <Link
                    to={`/hr/assessments/${assessment.id}/edit`}
                    className="p-2 hover:bg-zinc-100 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4 text-zinc-600" />
                  </Link>
                  <button
                    className="p-2 hover:bg-zinc-100 rounded-lg transition-colors"
                    title="Duplicate"
                  >
                    <Copy className="w-4 h-4 text-zinc-600" />
                  </button>
                  <button className="p-2 hover:bg-zinc-100 rounded-lg transition-colors">
                    <MoreVertical className="w-4 h-4 text-zinc-400" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Assessment Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6">
            <h2 className="text-xl text-zinc-900 mb-4">Create New Assessment</h2>
            <p className="text-sm text-zinc-600 mb-6">Choose how you'd like to start building your assessment</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <Link
                to="/hr/assessments/create?mode=scratch"
                className="p-6 border-2 border-zinc-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all group"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors">
                  <Plus className="w-6 h-6 text-blue-600 group-hover:text-white" />
                </div>
                <h3 className="text-sm text-zinc-900 mb-2">From Scratch</h3>
                <p className="text-xs text-zinc-600">Build a completely custom assessment</p>
              </Link>

              <Link
                to="/hr/assessments/create?mode=template"
                className="p-6 border-2 border-zinc-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all group"
              >
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-indigo-600 transition-colors">
                  <Layout className="w-6 h-6 text-indigo-600 group-hover:text-white" />
                </div>
                <h3 className="text-sm text-zinc-900 mb-2">Use Template</h3>
                <p className="text-xs text-zinc-600">Start with a pre-built structure</p>
              </Link>

              <button
                className="p-6 border-2 border-zinc-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all group text-left"
              >
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-green-600 transition-colors">
                  <Copy className="w-6 h-6 text-green-600 group-hover:text-white" />
                </div>
                <h3 className="text-sm text-zinc-900 mb-2">Duplicate Existing</h3>
                <p className="text-xs text-zinc-600">Copy and modify an assessment</p>
              </button>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

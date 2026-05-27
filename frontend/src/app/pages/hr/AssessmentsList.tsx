import { Link } from "react-router-dom";
import { Plus, Search, Filter, MoreVertical, Copy, Edit2, Trash2, Eye, FileText, Clock, Briefcase } from "lucide-react";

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
  },
  {
    id: 5,
    name: "Junior Developer Screening",
    linkedTo: null,
    campaignId: null,
    status: "draft",
    questions: 25,
    sections: 2,
    duration: 45,
    lastUpdated: "2026-04-18",
    difficulty: "easy",
  },
  {
    id: 6,
    name: "Data Analyst Skills Test",
    linkedTo: "Data Analyst",
    campaignId: 3,
    status: "published",
    questions: 38,
    sections: 3,
    duration: 80,
    lastUpdated: "2026-04-08",
    difficulty: "medium",
  },
];

export default function AssessmentsList() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl text-zinc-900">Assessments Library</h1>
          <p className="text-sm sm:text-base text-zinc-600 mt-1">Create, manage, and reuse assessments across campaigns</p>
        </div>
        <Link
          to="/hr/assessments/create"
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Create Assessment
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 mb-6">
        <div className="p-4 border-b border-zinc-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search assessments..."
              className="w-full pl-10 pr-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button className="flex items-center justify-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors">
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filter</span>
          </button>
        </div>

        <div className="p-4 flex items-center gap-2 border-b border-zinc-200 overflow-x-auto">
          <button className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs sm:text-sm whitespace-nowrap">
            All (24)
          </button>
          <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-xs sm:text-sm whitespace-nowrap">
            Published (18)
          </button>
          <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-xs sm:text-sm whitespace-nowrap">
            Draft (6)
          </button>
          <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-xs sm:text-sm whitespace-nowrap">
            Linked (15)
          </button>
          <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-xs sm:text-sm whitespace-nowrap">
            Standalone (9)
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="border-b border-zinc-200">
              <tr>
                <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Assessment Name</th>
                <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Linked To</th>
                <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Status</th>
                <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Questions</th>
                <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Sections</th>
                <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Duration</th>
                <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Last Updated</th>
                <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {assessments.map((assessment) => (
                <tr key={assessment.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                  <td className="px-4 sm:px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <Link
                          to={`/hr/assessments/${assessment.id}`}
                          className="text-xs sm:text-sm text-zinc-900 hover:text-blue-600 block"
                        >
                          {assessment.name}
                        </Link>
                        <div className="text-xs text-zinc-500 mt-0.5">
                          {assessment.difficulty.charAt(0).toUpperCase() + assessment.difficulty.slice(1)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-xs sm:text-sm text-zinc-600">
                    {assessment.linkedTo ? (
                      <Link
                        to={`/hr/campaigns/${assessment.campaignId}`}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        {assessment.linkedTo}
                      </Link>
                    ) : (
                      <span className="text-zinc-400">Not linked</span>
                    )}
                  </td>
                  <td className="px-4 sm:px-6 py-4">
                    <span
                      className={`px-2 py-1 text-xs rounded whitespace-nowrap ${
                        assessment.status === "published"
                          ? "bg-green-50 text-green-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {assessment.status === "published" ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-xs sm:text-sm text-zinc-900">
                    {assessment.questions}
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-xs sm:text-sm text-zinc-900">
                    {assessment.sections}
                  </td>
                  <td className="px-4 sm:px-6 py-4">
                    <div className="flex items-center gap-1 text-xs sm:text-sm text-zinc-900">
                      <Clock className="w-3 sm:w-4 h-3 sm:h-4 text-zinc-400" />
                      {assessment.duration} min
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-xs sm:text-sm text-zinc-600">
                    {assessment.lastUpdated}
                  </td>
                  <td className="px-4 sm:px-6 py-4">
                    <div className="flex items-center gap-1">
                      <button
                        className="p-1.5 hover:bg-zinc-100 rounded transition-colors"
                        title="Preview"
                      >
                        <Eye className="w-4 h-4 text-zinc-600" />
                      </button>
                      <Link
                        to={`/hr/assessments/${assessment.id}/edit`}
                        className="p-1.5 hover:bg-zinc-100 rounded transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4 text-zinc-600" />
                      </Link>
                      <button
                        className="p-1.5 hover:bg-zinc-100 rounded transition-colors"
                        title="Duplicate"
                      >
                        <Copy className="w-4 h-4 text-zinc-600" />
                      </button>
                      <button className="p-1.5 hover:bg-zinc-100 rounded transition-colors">
                        <MoreVertical className="w-4 h-4 text-zinc-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">24</div>
              <div className="text-xs sm:text-sm text-zinc-600">Total Assessments</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">18</div>
              <div className="text-xs sm:text-sm text-zinc-600">Published</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">6</div>
              <div className="text-xs sm:text-sm text-zinc-600">Draft</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">15</div>
              <div className="text-xs sm:text-sm text-zinc-600">Linked to Campaigns</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

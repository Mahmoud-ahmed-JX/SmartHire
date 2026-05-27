import { Link } from "react-router-dom";
import { ArrowLeft, Search, Filter, Download, Mail } from "lucide-react";

const applicants = [
  {
    id: 1,
    name: "Sarah Johnson",
    email: "sarah.j@email.com",
    appliedDate: "2026-04-10",
    overallScore: 92,
    technicalScore: 94,
    softSkillsScore: 88,
    status: "qualified",
    experience: "6 years",
  },
  {
    id: 2,
    name: "Michael Chen",
    email: "m.chen@email.com",
    appliedDate: "2026-04-09",
    overallScore: 78,
    technicalScore: 82,
    softSkillsScore: 72,
    status: "review",
    experience: "4 years",
  },
  {
    id: 3,
    name: "Emily Rodriguez",
    email: "emily.r@email.com",
    appliedDate: "2026-04-08",
    overallScore: 88,
    technicalScore: 90,
    softSkillsScore: 85,
    status: "qualified",
    experience: "5 years",
  },
  {
    id: 4,
    name: "David Kim",
    email: "d.kim@email.com",
    appliedDate: "2026-04-08",
    overallScore: 95,
    technicalScore: 96,
    softSkillsScore: 93,
    status: "qualified",
    experience: "7 years",
  },
  {
    id: 5,
    name: "Jessica Taylor",
    email: "j.taylor@email.com",
    appliedDate: "2026-04-07",
    overallScore: 64,
    technicalScore: 68,
    softSkillsScore: 58,
    status: "rejected",
    experience: "2 years",
  },
  {
    id: 6,
    name: "Alex Morgan",
    email: "alex.m@email.com",
    appliedDate: "2026-04-07",
    overallScore: 81,
    technicalScore: 85,
    softSkillsScore: 75,
    status: "review",
    experience: "5 years",
  },
  {
    id: 7,
    name: "Rachel Green",
    email: "rachel.g@email.com",
    appliedDate: "2026-04-06",
    overallScore: 90,
    technicalScore: 89,
    softSkillsScore: 92,
    status: "qualified",
    experience: "6 years",
  },
  {
    id: 8,
    name: "James Wilson",
    email: "james.w@email.com",
    appliedDate: "2026-04-06",
    overallScore: 72,
    technicalScore: 75,
    softSkillsScore: 68,
    status: "review",
    experience: "3 years",
  },
];

export default function ApplicantsPipeline() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <Link to="/hr/campaigns/1" className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Campaign
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl text-zinc-900">Applicants Pipeline</h1>
            <p className="text-zinc-600 mt-1">Senior Frontend Developer • 124 applicants</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors">
              <Download className="w-4 h-4" />
              Export
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Mail className="w-4 h-4" />
              Send Email
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200">
        <div className="p-4 border-b border-zinc-200 flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search applicants..."
              className="w-full pl-10 pr-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors">
            <Filter className="w-4 h-4" />
            Filter
          </button>
        </div>

        <div className="p-4 flex items-center gap-2 border-b border-zinc-200">
          <button className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-sm">
            All (124)
          </button>
          <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-sm">
            Qualified (18)
          </button>
          <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-sm">
            Under Review (34)
          </button>
          <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-sm">
            Rejected (72)
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-zinc-200">
              <tr>
                <th className="text-left px-6 py-3">
                  <input type="checkbox" className="rounded" />
                </th>
                <th className="text-left px-6 py-3 text-sm text-zinc-600">Candidate</th>
                <th className="text-left px-6 py-3 text-sm text-zinc-600">Applied</th>
                <th className="text-left px-6 py-3 text-sm text-zinc-600">Experience</th>
                <th className="text-left px-6 py-3 text-sm text-zinc-600">Overall</th>
                <th className="text-left px-6 py-3 text-sm text-zinc-600">Technical</th>
                <th className="text-left px-6 py-3 text-sm text-zinc-600">Soft Skills</th>
                <th className="text-left px-6 py-3 text-sm text-zinc-600">Status</th>
                <th className="text-left px-6 py-3 text-sm text-zinc-600"></th>
              </tr>
            </thead>
            <tbody>
              {applicants.map((applicant) => (
                <tr key={applicant.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                  <td className="px-6 py-4">
                    <input type="checkbox" className="rounded" />
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm text-zinc-900">{applicant.name}</div>
                      <div className="text-xs text-zinc-500">{applicant.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-600">{applicant.appliedDate}</td>
                  <td className="px-6 py-4 text-sm text-zinc-600">{applicant.experience}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="text-sm text-zinc-900">{applicant.overallScore}%</div>
                      <div className="w-12 h-1.5 bg-zinc-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full"
                          style={{ width: `${applicant.overallScore}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-900">{applicant.technicalScore}%</td>
                  <td className="px-6 py-4 text-sm text-zinc-900">{applicant.softSkillsScore}%</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 text-xs rounded ${
                        applicant.status === "qualified"
                          ? "bg-green-50 text-green-700"
                          : applicant.status === "review"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {applicant.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <Link
                      to={`/hr/campaigns/1/applicants/${applicant.id}`}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-zinc-200 flex items-center justify-between">
          <div className="text-sm text-zinc-600">Showing 8 of 124 applicants</div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 border border-zinc-300 rounded-lg hover:bg-zinc-50 text-sm">
              Previous
            </button>
            <button className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-sm">1</button>
            <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-sm">2</button>
            <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-sm">3</button>
            <button className="px-3 py-1.5 border border-zinc-300 rounded-lg hover:bg-zinc-50 text-sm">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

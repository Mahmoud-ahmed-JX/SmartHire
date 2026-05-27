import { Link } from "react-router-dom";
import { Plus, Search, Filter, MoreVertical, Users, Calendar, TrendingUp } from "lucide-react";

const campaigns = [
  {
    id: 1,
    title: "Senior Frontend Developer",
    department: "Engineering",
    posted: "2026-03-15",
    deadline: "2026-04-30",
    applicants: 124,
    qualified: 18,
    status: "active",
  },
  {
    id: 2,
    title: "Product Manager",
    department: "Product",
    posted: "2026-03-20",
    deadline: "2026-05-15",
    applicants: 89,
    qualified: 12,
    status: "active",
  },
  {
    id: 3,
    title: "Data Analyst",
    department: "Analytics",
    posted: "2026-03-10",
    deadline: "2026-04-20",
    applicants: 67,
    qualified: 23,
    status: "active",
  },
  {
    id: 4,
    title: "UX Designer",
    department: "Design",
    posted: "2026-02-28",
    deadline: "2026-04-15",
    applicants: 156,
    qualified: 31,
    status: "active",
  },
  {
    id: 5,
    title: "Backend Engineer",
    department: "Engineering",
    posted: "2026-02-15",
    deadline: "2026-03-31",
    applicants: 203,
    qualified: 42,
    status: "closed",
  },
  {
    id: 6,
    title: "Marketing Specialist",
    department: "Marketing",
    posted: "2026-04-01",
    deadline: "2026-05-20",
    applicants: 34,
    qualified: 8,
    status: "draft",
  },
];

export default function CampaignsList() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl text-zinc-900">Campaigns</h1>
          <p className="text-sm sm:text-base text-zinc-600 mt-1">Manage your job postings and hiring campaigns</p>
        </div>
        <Link
          to="/hr/campaigns/create"
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New Campaign
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 mb-6">
        <div className="p-4 border-b border-zinc-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search campaigns..."
              className="w-full pl-10 pr-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button className="flex items-center justify-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors">
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filter</span>
          </button>
        </div>

        <div className="p-4 flex items-center gap-2 border-b border-zinc-200 overflow-x-auto">
          <button className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-sm">
            All (24)
          </button>
          <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-sm">
            Active (18)
          </button>
          <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-sm">
            Draft (3)
          </button>
          <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-sm">
            Closed (3)
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="border-b border-zinc-200">
              <tr>
                <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Campaign</th>
                <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Department</th>
                <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Posted</th>
                <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Deadline</th>
                <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Applicants</th>
                <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Qualified</th>
                <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Status</th>
                <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600"></th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((campaign) => (
                <tr key={campaign.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                  <td className="px-4 sm:px-6 py-4">
                    <Link to={`/hr/campaigns/${campaign.id}`} className="text-xs sm:text-sm text-zinc-900 hover:text-blue-600">
                      {campaign.title}
                    </Link>
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-xs sm:text-sm text-zinc-600">{campaign.department}</td>
                  <td className="px-4 sm:px-6 py-4 text-xs sm:text-sm text-zinc-600">{campaign.posted}</td>
                  <td className="px-4 sm:px-6 py-4 text-xs sm:text-sm text-zinc-600">{campaign.deadline}</td>
                  <td className="px-4 sm:px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-zinc-400" />
                      <span className="text-xs sm:text-sm text-zinc-900">{campaign.applicants}</span>
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                      <span className="text-xs sm:text-sm text-zinc-900">{campaign.qualified}</span>
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4">
                    <span
                      className={`px-2 py-1 text-xs rounded whitespace-nowrap ${
                        campaign.status === "active"
                          ? "bg-green-50 text-green-700"
                          : campaign.status === "draft"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-zinc-100 text-zinc-600"
                      }`}
                    >
                      {campaign.status}
                    </span>
                  </td>
                  <td className="px-4 sm:px-6 py-4">
                    <button className="p-1 hover:bg-zinc-100 rounded">
                      <MoreVertical className="w-4 h-4 text-zinc-400" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">24</div>
              <div className="text-sm text-zinc-600">Total Campaigns</div>
            </div>
          </div>
          <div className="text-xs text-green-600">+3 this month</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">1,247</div>
              <div className="text-sm text-zinc-600">Total Applicants</div>
            </div>
          </div>
          <div className="text-xs text-green-600">+156 this week</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">14.9%</div>
              <div className="text-sm text-zinc-600">Qualification Rate</div>
            </div>
          </div>
          <div className="text-xs text-red-600">-2.3% vs last month</div>
        </div>
      </div>
    </div>
  );
}

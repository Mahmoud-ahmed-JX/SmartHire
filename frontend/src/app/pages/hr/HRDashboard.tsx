import { Link } from "react-router-dom";
import { Briefcase, Users, TrendingUp, Clock, BarChart3, Plus, FileText } from "lucide-react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const applicationTrend = [
  { month: "Jan", applications: 45 },
  { month: "Feb", applications: 52 },
  { month: "Mar", applications: 61 },
  { month: "Apr", applications: 73 },
  { month: "May", applications: 68 },
  { month: "Jun", applications: 82 },
];

const campaignPerformance = [
  { name: "Senior Frontend Dev", applicants: 124, qualified: 18 },
  { name: "Product Manager", applicants: 89, qualified: 12 },
  { name: "Data Analyst", applicants: 67, qualified: 23 },
  { name: "UX Designer", applicants: 156, qualified: 31 },
];

const recentApplications = [
  { id: 1, name: "Sarah Johnson", role: "Senior Frontend Developer", score: 92, time: "2 hours ago", status: "qualified" },
  { id: 2, name: "Michael Chen", role: "Product Manager", score: 78, time: "4 hours ago", status: "review" },
  { id: 3, name: "Emily Rodriguez", role: "Data Analyst", score: 88, time: "6 hours ago", status: "qualified" },
  { id: 4, name: "David Kim", role: "UX Designer", score: 95, time: "8 hours ago", status: "qualified" },
  { id: 5, name: "Jessica Taylor", role: "Senior Frontend Developer", score: 64, time: "10 hours ago", status: "rejected" },
];

export default function HRDashboard() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl text-zinc-900">Dashboard</h1>
          <p className="text-sm sm:text-base text-zinc-600 mt-1">Overview of your hiring activity</p>
        </div>
        <Link
          to="/hr/campaigns/create"
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New Campaign
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">+12%</span>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">24</div>
          <div className="text-sm text-zinc-600">Active Campaigns</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-indigo-600" />
            </div>
            <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">+8%</span>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">1,247</div>
          <div className="text-sm text-zinc-600">Total Applicants</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">+23%</span>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">186</div>
          <div className="text-sm text-zinc-600">Qualified Candidates</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <span className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded">-15%</span>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">12.4</div>
          <div className="text-sm text-zinc-600">Avg. Days to Hire</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="lg:col-span-2 bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <div>
              <h2 className="text-base sm:text-lg text-zinc-900">Application Trend</h2>
              <p className="text-xs sm:text-sm text-zinc-600">Applications over the last 6 months</p>
            </div>
            <BarChart3 className="w-5 h-5 text-zinc-400" />
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={applicationTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey="month" stroke="#71717a" tick={{ fontSize: 12 }} />
              <YAxis stroke="#71717a" tick={{ fontSize: 12 }} />
              <Tooltip />
              <Area type="monotone" dataKey="applications" stroke="#2563eb" fill="#3b82f6" fillOpacity={0.2} id="area-applications" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <h2 className="text-base sm:text-lg text-zinc-900 mb-2">Quick Actions</h2>
          <p className="text-xs sm:text-sm text-zinc-600 mb-4 sm:mb-6">Common tasks</p>
          <div className="space-y-3">
            <Link
              to="/hr/campaigns/create"
              className="block px-4 py-3 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <div className="text-sm text-zinc-900">Create Campaign</div>
              <div className="text-xs text-zinc-600 mt-1">Post a new job opening</div>
            </Link>
            <Link
              to="/hr/assessments/create"
              className="block px-4 py-3 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                <div className="text-sm text-zinc-900">Build Assessment</div>
              </div>
              <div className="text-xs text-zinc-600 mt-1">Create reusable test</div>
            </Link>
            <Link
              to="/hr/analytics"
              className="block px-4 py-3 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <div className="text-sm text-zinc-900">View Analytics</div>
              <div className="text-xs text-zinc-600 mt-1">Deep dive into metrics</div>
            </Link>
            <Link
              to="/hr/anti-cheat"
              className="block px-4 py-3 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <div className="text-sm text-zinc-900">Anti-Cheat Config</div>
              <div className="text-xs text-zinc-600 mt-1">Configure security settings</div>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <h2 className="text-base sm:text-lg text-zinc-900 mb-4 sm:mb-6">Campaign Performance</h2>
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <div className="min-w-[400px] px-4 sm:px-0">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={campaignPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                  <XAxis dataKey="name" stroke="#71717a" tick={{ fontSize: 10 }} angle={-15} textAnchor="end" height={80} />
                  <YAxis stroke="#71717a" tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="applicants" fill="#3b82f6" radius={[4, 4, 0, 0]} id="bar-applicants" />
                  <Bar dataKey="qualified" fill="#22c55e" radius={[4, 4, 0, 0]} id="bar-qualified" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-base sm:text-lg text-zinc-900">Recent Applications</h2>
            <Link to="/hr/campaigns" className="text-sm text-blue-600 hover:text-blue-700">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {recentApplications.map((app) => (
              <div key={app.id} className="flex items-center justify-between py-3 border-b border-zinc-100 last:border-0">
                <div className="flex-1">
                  <div className="text-sm text-zinc-900">{app.name}</div>
                  <div className="text-xs text-zinc-500">{app.role}</div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-sm text-zinc-900">{app.score}%</div>
                  <span
                    className={`px-2 py-1 text-xs rounded ${
                      app.status === "qualified"
                        ? "bg-green-50 text-green-700"
                        : app.status === "review"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {app.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
import { Link } from "react-router-dom";
import { Briefcase, Target, TrendingUp, Clock, Star, ArrowRight, Lock, Calendar, CheckCircle2, AlertCircle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const progressData = [
  { date: "Week 1", score: 65 },
  { date: "Week 2", score: 72 },
  { date: "Week 3", score: 78 },
  { date: "Week 4", score: 85 },
];

const recentJobs = [
  { id: 1, title: "Senior Frontend Developer", company: "TechCorp Inc.", location: "San Francisco, CA", posted: "2 days ago" },
  { id: 2, title: "React Developer", company: "StartupXYZ", location: "Remote", posted: "3 days ago" },
  { id: 3, title: "Full Stack Engineer", company: "InnovateLabs", location: "New York, NY", posted: "1 week ago" },
];

const recentAssessments = [
  {
    id: 1,
    title: "Frontend Development",
    score: 88,
    campaign: "Senior Frontend Developer",
    status: "completed",
    statusText: "Completed",
    availableFrom: "2026-04-10 09:00",
    availableUntil: "2026-04-10 18:00",
  },
  {
    id: 2,
    title: "React Assessment",
    score: null,
    campaign: "React Developer",
    status: "available",
    statusText: "Available Now",
    availableFrom: "2026-04-23 09:00",
    availableUntil: "2026-04-25 23:59",
  },
  {
    id: 3,
    title: "Full Stack Assessment",
    score: null,
    campaign: "Full Stack Engineer",
    status: "scheduled",
    statusText: "Scheduled",
    availableFrom: "2026-04-25 10:00",
    availableUntil: "2026-04-27 18:00",
  },
  {
    id: 4,
    title: "Backend Assessment",
    score: null,
    campaign: "Backend Engineer",
    status: "expired",
    statusText: "Expired",
    availableFrom: "2026-04-15 09:00",
    availableUntil: "2026-04-20 18:00",
  },
];

export default function CandidateDashboard() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl text-zinc-900">Welcome back, Alex!</h1>
        <p className="text-sm sm:text-base text-zinc-600 mt-1">Here's your progress and latest opportunities</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">8</div>
          <div className="text-sm text-zinc-600">Applications Submitted</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">+12%</span>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">85%</div>
          <div className="text-sm text-zinc-600">Readiness Score</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-indigo-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">12</div>
          <div className="text-sm text-zinc-600">Practice Tests Taken</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Star className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">88%</div>
          <div className="text-sm text-zinc-600">Avg Assessment Score</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="lg:col-span-2 bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <div>
              <h2 className="text-base sm:text-lg text-zinc-900">Your Progress</h2>
              <p className="text-xs sm:text-sm text-zinc-600">Last 4 weeks</p>
            </div>
            <Link to="/candidate/progress" className="text-sm text-blue-600 hover:text-blue-700">
              View details
            </Link>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={progressData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey="date" stroke="#71717a" tick={{ fontSize: 12 }} />
              <YAxis stroke="#71717a" domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <h2 className="text-base sm:text-lg text-zinc-900 mb-2">Quick Actions</h2>
          <p className="text-xs sm:text-sm text-zinc-600 mb-4 sm:mb-6">Continue your journey</p>
          <div className="space-y-3">
            <Link
              to="/candidate/jobs"
              className="block px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <div className="text-sm">Browse Jobs</div>
              <div className="text-xs opacity-90 mt-1">24 new matches</div>
            </Link>
            <Link
              to="/candidate/practice"
              className="block px-4 py-3 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <div className="text-sm text-zinc-900">Practice Mode</div>
              <div className="text-xs text-zinc-600 mt-1">Improve your skills</div>
            </Link>
            <Link
              to="/candidate/readiness"
              className="block px-4 py-3 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <div className="text-sm text-zinc-900">Check Readiness</div>
              <div className="text-xs text-zinc-600 mt-1">See your score</div>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-base sm:text-lg text-zinc-900">Recommended Jobs</h2>
            <Link to="/candidate/jobs" className="text-xs sm:text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View all
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3 sm:space-y-4">
            {recentJobs.map((job) => (
              <Link
                key={job.id}
                to={`/candidate/jobs/${job.id}`}
                className="block p-4 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-sm text-zinc-900">{job.title}</h3>
                    <p className="text-xs text-zinc-600 mt-1">{job.company}</p>
                  </div>
                  <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">New</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-zinc-600">
                  <span>{job.location}</span>
                  <span>•</span>
                  <span>{job.posted}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-base sm:text-lg text-zinc-900">My Assessments</h2>
            <Link to="/candidate/progress" className="text-xs sm:text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View all
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3 sm:space-y-4">
            {recentAssessments.map((assessment) => (
              <div
                key={assessment.id}
                className={`p-4 rounded-lg border ${
                  assessment.status === "completed"
                    ? "border-green-200 bg-green-50/30"
                    : assessment.status === "available"
                    ? "border-blue-200 bg-blue-50/30"
                    : assessment.status === "scheduled"
                    ? "border-amber-200 bg-amber-50/30"
                    : "border-zinc-300 bg-zinc-50"
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm text-zinc-900">{assessment.title}</h3>
                      {assessment.status === "completed" && <CheckCircle2 className="w-4 h-4 text-green-600" />}
                      {assessment.status === "available" && <Clock className="w-4 h-4 text-blue-600" />}
                      {assessment.status === "scheduled" && <Calendar className="w-4 h-4 text-amber-600" />}
                      {assessment.status === "expired" && <Lock className="w-4 h-4 text-zinc-500" />}
                    </div>
                    <p className="text-xs text-zinc-600">{assessment.campaign}</p>
                  </div>
                  {assessment.status === "completed" ? (
                    <div className="text-right">
                      <div className="text-lg text-zinc-900 font-semibold">{assessment.score}%</div>
                      <span className="text-xs text-green-600">Completed</span>
                    </div>
                  ) : null}
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div className="text-zinc-600">
                    {assessment.status === "available" && (
                      <span>Available until {assessment.availableUntil.split(" ")[0]}</span>
                    )}
                    {assessment.status === "scheduled" && (
                      <span>Available from {assessment.availableFrom.split(" ")[0]}</span>
                    )}
                    {assessment.status === "expired" && (
                      <span className="text-red-600">Expired on {assessment.availableUntil.split(" ")[0]}</span>
                    )}
                    {assessment.status === "completed" && (
                      <span>Completed on {assessment.availableFrom.split(" ")[0]}</span>
                    )}
                  </div>

                  {assessment.status === "available" && (
                    <Link
                      to={`/candidate/assessment/${assessment.id}`}
                      className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Start Assessment
                    </Link>
                  )}
                  {assessment.status === "scheduled" && (
                    <button
                      disabled
                      className="px-3 py-1.5 bg-zinc-200 text-zinc-500 rounded-lg cursor-not-allowed flex items-center gap-1"
                    >
                      <Lock className="w-3 h-3" />
                      Locked
                    </button>
                  )}
                  {assessment.status === "expired" && (
                    <button
                      disabled
                      className="px-3 py-1.5 bg-zinc-200 text-zinc-500 rounded-lg cursor-not-allowed"
                    >
                      Expired
                    </button>
                  )}
                  {assessment.status === "completed" && (
                    <Link
                      to={`/candidate/results/${assessment.id}`}
                      className="px-3 py-1.5 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50"
                    >
                      View Results
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

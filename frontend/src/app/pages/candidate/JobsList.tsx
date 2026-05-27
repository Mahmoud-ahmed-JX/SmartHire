import { Link } from "react-router-dom";
import { Search, Filter, MapPin, Briefcase, Clock, Building2, Star, TrendingUp } from "lucide-react";

const recommendedJobs = [
  {
    id: 1,
    title: "Senior Frontend Developer",
    company: "TechCorp Inc.",
    location: "San Francisco, CA",
    type: "Full-time",
    mode: "Hybrid",
    salary: "$120k - $160k",
    posted: "2 days ago",
    applicants: 124,
    match: 95,
    recommended: true,
    reason: "Matches your Frontend Development interest",
  },
  {
    id: 2,
    title: "React Developer",
    company: "StartupXYZ",
    location: "Remote",
    type: "Full-time",
    mode: "Remote",
    salary: "$100k - $140k",
    posted: "3 days ago",
    applicants: 89,
    match: 92,
    recommended: true,
    reason: "Based on your profile and skills",
  },
];

const jobs = [
  {
    id: 1,
    title: "Senior Frontend Developer",
    company: "TechCorp Inc.",
    location: "San Francisco, CA",
    type: "Full-time",
    mode: "Hybrid",
    salary: "$120k - $160k",
    posted: "2 days ago",
    applicants: 124,
    match: 95,
  },
  {
    id: 2,
    title: "React Developer",
    company: "StartupXYZ",
    location: "Remote",
    type: "Full-time",
    mode: "Remote",
    salary: "$100k - $140k",
    posted: "3 days ago",
    applicants: 89,
    match: 92,
  },
  {
    id: 3,
    title: "Full Stack Engineer",
    company: "InnovateLabs",
    location: "New York, NY",
    type: "Full-time",
    mode: "On-site",
    salary: "$110k - $150k",
    posted: "1 week ago",
    applicants: 156,
    match: 88,
  },
  {
    id: 4,
    title: "Frontend Engineer",
    company: "DesignFirst Co.",
    location: "Austin, TX",
    type: "Full-time",
    mode: "Hybrid",
    salary: "$95k - $130k",
    posted: "1 week ago",
    applicants: 67,
    match: 90,
  },
  {
    id: 5,
    title: "UI Developer",
    company: "Creative Agency",
    location: "Remote",
    type: "Contract",
    mode: "Remote",
    salary: "$80k - $110k",
    posted: "2 weeks ago",
    applicants: 45,
    match: 85,
  },
];

export default function JobsList() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl text-zinc-900">Browse Jobs</h1>
        <p className="text-sm sm:text-base text-zinc-600 mt-1">Find opportunities that match your skills and goals</p>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 mb-6">
        <div className="p-4 border-b border-zinc-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search by title, company, or keyword..."
              className="w-full pl-10 pr-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button className="flex items-center justify-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors">
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
          </button>
        </div>

        <div className="p-4 flex items-center gap-2 border-b border-zinc-200 overflow-x-auto">
          <button className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs sm:text-sm whitespace-nowrap">
            All Jobs (127)
          </button>
          <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-xs sm:text-sm whitespace-nowrap">
            Best Match (24)
          </button>
          <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-xs sm:text-sm whitespace-nowrap">
            Recently Posted (18)
          </button>
          <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-xs sm:text-sm whitespace-nowrap">
            Saved (5)
          </button>
        </div>
      </div>

      {/* Recommended for You Section */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Star className="w-5 h-5 text-amber-500" />
          <h2 className="text-lg text-zinc-900 font-medium">Recommended for You</h2>
        </div>
        <div className="grid grid-cols-1 gap-4">
          {recommendedJobs.map((job) => (
            <Link
              key={job.id}
              to={`/candidate/jobs/${job.id}`}
              className="block bg-gradient-to-br from-blue-50 to-indigo-50 p-4 sm:p-6 rounded-xl border-2 border-blue-200 hover:shadow-lg transition-all"
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3 mb-2">
                    <h3 className="text-base sm:text-lg text-zinc-900 font-medium">{job.title}</h3>
                    <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded font-medium">
                      {job.match}% match
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-600 mb-2">
                    <div className="flex items-center gap-1">
                      <Building2 className="w-4 h-4" />
                      <span>{job.company}</span>
                    </div>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{job.location}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-blue-700">
                    <TrendingUp className="w-4 h-4" />
                    <span>{job.reason}</span>
                  </div>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
                  Apply Now
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-600">
                <div className="flex items-center gap-1">
                  <Briefcase className="w-4 h-4" />
                  <span>{job.type}</span>
                </div>
                <span>•</span>
                <span>{job.mode}</span>
                <span>•</span>
                <span>{job.salary}</span>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{job.posted}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* All Jobs Section */}
      <div className="mb-4">
        <h2 className="text-lg text-zinc-900 font-medium mb-4">All Jobs</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {jobs.map((job) => (
            <Link
              key={job.id}
              to={`/candidate/jobs/${job.id}`}
              className="block bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 hover:shadow-lg transition-all"
            >
              <div className="flex flex-col sm:flex-row items-start justify-between gap-3 sm:gap-4 mb-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                    <h3 className="text-base sm:text-lg text-zinc-900">{job.title}</h3>
                    <span
                      className={`px-2 py-1 text-xs rounded ${
                        job.match >= 90
                          ? "bg-green-50 text-green-700"
                          : job.match >= 85
                          ? "bg-blue-50 text-blue-700"
                          : "bg-zinc-100 text-zinc-700"
                      }`}
                    >
                      {job.match}% match
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-zinc-600">
                    <div className="flex items-center gap-1">
                      <Building2 className="w-3 sm:w-4 h-3 sm:h-4" />
                      <span>{job.company}</span>
                    </div>
                    <span className="hidden sm:inline">•</span>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3 sm:w-4 h-3 sm:h-4" />
                      <span>{job.location}</span>
                    </div>
                  </div>
                </div>
                <button className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap">
                  Apply Now
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-zinc-600 mb-4">
                <div className="flex items-center gap-1">
                  <Briefcase className="w-3 sm:w-4 h-3 sm:h-4" />
                  <span>{job.type}</span>
                </div>
                <span className="hidden sm:inline">•</span>
                <span>{job.mode}</span>
                <span className="hidden sm:inline">•</span>
                <span className="hidden sm:inline">{job.salary}</span>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0 pt-4 border-t border-zinc-200">
                <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs text-zinc-600">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 sm:w-4 h-3 sm:h-4" />
                    <span>Posted {job.posted}</span>
                  </div>
                  <span className="hidden sm:inline">•</span>
                  <span>{job.applicants} applicants</span>
                </div>
                <button className="text-xs text-blue-600 hover:text-blue-700 self-start sm:self-auto">Save job</button>
              </div>
            </Link>
          ))}
        </div>

        <div className="space-y-6 lg:sticky lg:top-4 lg:self-start">
          <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Filters</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-700 mb-2">Location</label>
                <select className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option>All locations</option>
                  <option>San Francisco, CA</option>
                  <option>New York, NY</option>
                  <option>Remote</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Work Mode</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="rounded" />
                    <span className="text-zinc-700">Remote</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="rounded" />
                    <span className="text-zinc-700">Hybrid</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="rounded" />
                    <span className="text-zinc-700">On-site</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Employment Type</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span className="text-zinc-700">Full-time</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="rounded" />
                    <span className="text-zinc-700">Part-time</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="rounded" />
                    <span className="text-zinc-700">Contract</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl">
            <h3 className="text-sm text-blue-900 mb-2">Job Alerts</h3>
            <p className="text-xs text-blue-700 mb-3">
              Get notified about new jobs matching your preferences
            </p>
            <button className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 w-full">
              Enable Alerts
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

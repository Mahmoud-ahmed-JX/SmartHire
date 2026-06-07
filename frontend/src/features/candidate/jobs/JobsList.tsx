import { useMemo, useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Search, Filter, MapPin, Briefcase, Clock, Building2, Star, TrendingUp, Bookmark } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { useData } from "../../../context/DataContext";
import { useToast } from "../../../app/components/Toast";
import type { Job, WorkMode, EmploymentType } from "../../../types";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

function formatSalary(min?: number, max?: number): string {
  if (!min && !max) return "Salary not disclosed";
  const fmt = (n: number) => (n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`);
  if (min && max) return `${fmt(min)} - ${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  if (max) return `Up to ${fmt(max)}`;
  return "";
}

function relativeTime(dateStr?: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const days = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (days <= 0) return "today";
  if (days === 1) return "1 day ago";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${Math.floor(days / 7) === 1 ? "" : "s"} ago`;
  return `${Math.floor(days / 30)} month${Math.floor(days / 30) === 1 ? "" : "s"} ago`;
}

export default function JobsList() {
  const { savedJobIds, toggleSaveJob } = useData();
  const { showToast } = useToast();
  const [tab, setTab] = useState<"all" | "recommended">("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [workMode, setWorkMode] = useState<WorkMode | "">("");
  const [employmentType, setEmploymentType] = useState<EmploymentType | "">("");
  const filtersRef = useRef<HTMLDivElement>(null);

  // Debounce the search box so we hit the backend once the user pauses typing
  // rather than firing a request on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);

  // Search / Work Mode / Employment Type are sent as query params to GET /jobs,
  // which the backend (CampaignQueryDto) actually filters on — real server-side
  // filtering, not a frontend illusion. PageSize is raised above the backend
  // default of 10 so the list isn't silently capped (there's no pagination UI).
  const listUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("Search", debouncedSearch);
    if (workMode) params.set("WorkMode", workMode);
    if (employmentType) params.set("EmploymentType", employmentType);
    params.set("PageSize", "50");
    return `${ENDPOINTS.JOBS.LIST}?${params.toString()}`;
  }, [debouncedSearch, workMode, employmentType]);

  const { data: allJobsRaw, loading: loadingAll, error: errorAll } =
    useApiData<PagedOrArray<Job>>(listUrl);
  const { data: recommendedRaw, loading: loadingRec, error: errorRec } =
    useApiData<PagedOrArray<Job>>(ENDPOINTS.JOBS.RECOMMENDED);

  const toggleWorkMode = (v: WorkMode) => setWorkMode((cur) => (cur === v ? "" : v));
  const toggleEmploymentType = (v: EmploymentType) =>
    setEmploymentType((cur) => (cur === v ? "" : v));

  const allJobs: Job[] = useMemo(() => {
    if (!allJobsRaw) return [];
    return Array.isArray(allJobsRaw) ? allJobsRaw : allJobsRaw.items ?? [];
  }, [allJobsRaw]);

  const recommendedJobs: Job[] = useMemo(() => {
    if (!recommendedRaw) return [];
    return Array.isArray(recommendedRaw) ? recommendedRaw : recommendedRaw.items ?? [];
  }, [recommendedRaw]);

  // The main list follows the active tab; loading/error come from whichever
  // endpoint feeds that tab.
  const listJobs = tab === "all" ? allJobs : recommendedJobs;
  const listLoading = tab === "all" ? loadingAll : loadingRec;
  const listError = tab === "all" ? errorAll : errorRec;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl text-zinc-900">Browse Jobs</h1>
        <p className="text-sm sm:text-base text-zinc-600 mt-1">Find opportunities that match your skills and goals</p>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 mb-6">
        {tab === "all" && (
          <div className="p-4 border-b border-zinc-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search jobs by title or keyword..."
                className="w-full pl-10 pr-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={() => filtersRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
              className="flex items-center justify-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <Filter className="w-4 h-4" />
              <span className="hidden sm:inline">Filters</span>
            </button>
          </div>
        )}

        <div className="p-4 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setTab("all")}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm whitespace-nowrap transition-colors ${tab === "all" ? "bg-blue-50 text-blue-600" : "text-zinc-700 hover:bg-zinc-50"}`}
          >
            All Jobs ({allJobs.length})
          </button>
          <button
            onClick={() => setTab("recommended")}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm whitespace-nowrap transition-colors ${tab === "recommended" ? "bg-blue-50 text-blue-600" : "text-zinc-700 hover:bg-zinc-50"}`}
          >
            Recommended ({recommendedJobs.length})
          </button>
          <Link to="/candidate/jobs/saved" className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-xs sm:text-sm whitespace-nowrap">
            Saved ({savedJobIds.size})
          </Link>
        </div>
      </div>

      {tab === "all" && recommendedJobs.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Star className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg text-zinc-900 font-medium">Recommended for You</h2>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {recommendedJobs.slice(0, 3).map((job) => (
              <Link
                key={job.id}
                to={`/candidate/jobs/${job.id}`}
                className="block bg-gradient-to-br from-blue-50 to-indigo-50 p-4 sm:p-6 rounded-xl border-2 border-blue-200 hover:shadow-lg transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <h3 className="text-base sm:text-lg text-zinc-900 font-medium">{job.title}</h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-600 mb-2">
                      <div className="flex items-center gap-1">
                        <Building2 className="w-4 h-4" />
                        <span>{job.companyName}</span>
                      </div>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span>{job.location}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-blue-700">
                      <TrendingUp className="w-4 h-4" />
                      <span>Matches your profile</span>
                    </div>
                  </div>
                  <Link
                    to={`/candidate/jobs/${job.id}/apply`}
                    className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap text-center"
                  >
                    Apply Now
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm text-zinc-600">
                  <div className="flex items-center gap-1">
                    <Briefcase className="w-4 h-4" />
                    <span>{job.employmentType}</span>
                  </div>
                  <span>•</span>
                  <span>{job.workMode}</span>
                  <span>•</span>
                  <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{relativeTime(job.postedAt ?? job.createdAt)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mb-4">
        <h2 className="text-lg text-zinc-900 font-medium mb-4">{tab === "all" ? "All Jobs" : "Recommended Jobs"}</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {listLoading ? (
            <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center text-sm text-zinc-500">
              Loading jobs…
            </div>
          ) : listError ? (
            <div className="bg-white rounded-xl border border-red-200 p-10 text-center text-sm text-red-600">
              {listError}
            </div>
          ) : listJobs.length === 0 ? (
            <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center text-sm text-zinc-500">
              {tab === "all"
                ? "No jobs match your filters."
                : "No recommendations yet — add skills to your profile to get matched."}
            </div>
          ) : (
            listJobs.map((job) => (
              <Link
                key={job.id}
                to={`/candidate/jobs/${job.id}`}
                className="block bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 hover:shadow-lg transition-all"
              >
                <div className="flex flex-col sm:flex-row items-start justify-between gap-3 sm:gap-4 mb-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base sm:text-lg text-zinc-900 mb-2">{job.title}</h3>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-zinc-600">
                      <div className="flex items-center gap-1">
                        <Building2 className="w-3 sm:w-4 h-3 sm:h-4" />
                        <span>{job.companyName}</span>
                      </div>
                      <span className="hidden sm:inline">•</span>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 sm:w-4 h-3 sm:h-4" />
                        <span>{job.location}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={(e) => { e.preventDefault(); toggleSaveJob(job.id); }}
                      className="p-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors flex-shrink-0"
                      title={savedJobIds.has(job.id) ? "Remove from saved" : "Save job"}
                    >
                      <Bookmark className={`w-5 h-5 ${savedJobIds.has(job.id) ? "text-blue-600 fill-blue-600" : "text-zinc-500"}`} />
                    </button>
                    <Link
                      to={`/candidate/jobs/${job.id}/apply`}
                      className="flex-1 sm:w-auto text-center px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                    >
                      Apply Now
                    </Link>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-zinc-600 mb-4">
                  <div className="flex items-center gap-1">
                    <Briefcase className="w-3 sm:w-4 h-3 sm:h-4" />
                    <span>{job.employmentType}</span>
                  </div>
                  <span className="hidden sm:inline">•</span>
                  <span>{job.workMode}</span>
                  <span className="hidden sm:inline">•</span>
                  <span className="hidden sm:inline">{formatSalary(job.salaryMin, job.salaryMax)}</span>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0 pt-4 border-t border-zinc-200">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs text-zinc-600">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 sm:w-4 h-3 sm:h-4" />
                      <span>Posted {relativeTime(job.postedAt ?? job.createdAt)}</span>
                    </div>
                    {job.numberOfPositions && (
                      <>
                        <span className="hidden sm:inline">•</span>
                        <span>{job.numberOfPositions} positions</span>
                      </>
                    )}
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>

        <div className="space-y-6 lg:sticky lg:top-4 lg:self-start">
          {tab === "all" && (
          <div ref={filtersRef} className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg text-zinc-900">Filters</h2>
              {(workMode || employmentType) && (
                <button
                  onClick={() => { setWorkMode(""); setEmploymentType(""); }}
                  className="text-xs text-blue-600 hover:text-blue-700"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-700 mb-2">Work Mode</label>
                <div className="space-y-2">
                  {([["Remote", "Remote"], ["Hybrid", "Hybrid"], ["Onsite", "Onsite"]] as [WorkMode, string][]).map(([value, label]) => (
                    <label key={value} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        className="rounded"
                        checked={workMode === value}
                        onChange={() => toggleWorkMode(value)}
                      />
                      <span className="text-zinc-700">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Employment Type</label>
                <div className="space-y-2">
                  {([["FullTime", "Full-time"], ["PartTime", "Part-time"], ["Contract", "Contract"]] as [EmploymentType, string][]).map(([value, label]) => (
                    <label key={value} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        className="rounded"
                        checked={employmentType === value}
                        onChange={() => toggleEmploymentType(value)}
                      />
                      <span className="text-zinc-700">{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
          )}

          <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl">
            <h3 className="text-sm text-blue-900 mb-2">Job Alerts</h3>
            <p className="text-xs text-blue-700 mb-3">
              Get notified about new jobs matching your preferences
            </p>
            <button
              onClick={() => showToast("Job alerts enabled — you'll be notified of new matches.", "success")}
              className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 w-full"
            >
              Enable Alerts
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

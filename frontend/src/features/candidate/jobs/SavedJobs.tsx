import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Building2, MapPin, Briefcase, Clock } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { useData } from "../../../context/DataContext";
import type { Job } from "../../../types";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

function formatSalary(min?: number, max?: number): string {
  if (!min && !max) return "Salary not disclosed";
  const fmt = (n: number) => (n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`);
  if (min && max) return `${fmt(min)} - ${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  if (max) return `Up to ${fmt(max)}`;
  return "";
}

export default function SavedJobs() {
  const { toggleSaveJob } = useData();
  const { data, loading, error } = useApiData<PagedOrArray<Job>>(ENDPOINTS.CANDIDATE.SAVED_JOBS);

  // Track locally-removed jobs so unsaving makes the card disappear without a refetch.
  const [removed, setRemoved] = useState<Set<string>>(new Set());

  const savedJobs: Job[] = useMemo(() => {
    if (!data) return [];
    const arr = Array.isArray(data) ? data : data.items ?? [];
    return arr.filter((j) => !removed.has(j.id));
  }, [data, removed]);

  const handleUnsave = (id: string) => {
    toggleSaveJob(id);
    setRemoved((prev) => new Set(prev).add(id));
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl text-zinc-900">Saved Jobs</h1>
        <p className="text-sm sm:text-base text-zinc-600 mt-1">
          {savedJobs.length} job{savedJobs.length === 1 ? "" : "s"} saved
        </p>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-10 text-center text-sm text-zinc-500">Loading…</div>
      ) : error ? (
        <div className="bg-white rounded-xl border border-red-200 p-10 text-center text-sm text-red-600">{error}</div>
      ) : savedJobs.length === 0 ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center">
          <Bookmark className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
          <h2 className="text-base text-zinc-900 mb-1">No saved jobs yet</h2>
          <p className="text-sm text-zinc-500 mb-5">Browse jobs and tap the bookmark to save them here.</p>
          <Link to="/candidate/jobs" className="inline-block w-full sm:w-auto px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
            Browse Jobs
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {savedJobs.map((job) => (
            <div key={job.id} className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 hover:shadow-lg transition-all">
              <div className="flex flex-col sm:flex-row items-start justify-between gap-3 sm:gap-4 mb-4">
                <div className="flex-1 min-w-0">
                  <Link to={`/candidate/jobs/${job.id}`} className="text-base sm:text-lg text-zinc-900 hover:text-blue-600">
                    {job.title}
                  </Link>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-zinc-600 mt-2">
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
                    onClick={() => handleUnsave(job.id)}
                    className="p-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors"
                    title="Remove from saved"
                  >
                    <Bookmark className="w-5 h-5 text-blue-600 fill-blue-600" />
                  </button>
                  <Link
                    to={`/candidate/jobs/${job.id}/apply`}
                    className="flex-1 sm:flex-none px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap text-center"
                  >
                    Apply Now
                  </Link>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-zinc-600 pt-4 border-t border-zinc-100">
                <div className="flex items-center gap-1">
                  <Briefcase className="w-3 sm:w-4 h-3 sm:h-4" />
                  <span>{job.employmentType}</span>
                </div>
                <span className="hidden sm:inline">•</span>
                <span>{job.workMode}</span>
                <span className="hidden sm:inline">•</span>
                <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
                {job.applicationDeadline && (
                  <>
                    <span className="hidden sm:inline">•</span>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 sm:w-4 h-3 sm:h-4" />
                      <span>Closes {job.applicationDeadline.slice(0, 10)}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

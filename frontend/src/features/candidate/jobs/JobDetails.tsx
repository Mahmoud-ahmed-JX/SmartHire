import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Briefcase, DollarSign, Clock, Building2, Bookmark } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { useData } from "../../../context/DataContext";
import type { Job } from "../../../types";

function formatSalary(min?: number, max?: number): string {
  if (!min && !max) return "Not disclosed";
  const fmt = (n: number) => (n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`);
  if (min && max) return `${fmt(min)} - ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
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
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return `${Math.floor(days / 30)} months ago`;
}

export default function JobDetails() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toggleSaveJob, isJobSaved } = useData();
  const { data: job, loading, error } = useApiData<Job>(ENDPOINTS.JOBS.DETAIL(id));

  if (loading) return <div className="p-8 text-center text-sm text-zinc-500">Loading job…</div>;
  if (error) return <div className="p-8 text-center text-sm text-red-600">{error}</div>;
  if (!job) return <div className="p-8 text-center text-sm text-zinc-500">Job not found.</div>;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <Link to="/candidate/jobs" className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4 text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to Jobs
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl text-zinc-900">{job.title}</h1>
            <p className="text-base sm:text-lg text-zinc-600 mt-1">{job.companyName}</p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={() => toggleSaveJob(id)}
              className="p-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors"
              title={isJobSaved(id) ? "Remove from saved" : "Save job"}
            >
              <Bookmark className={`w-5 h-5 ${isJobSaved(id) ? "text-blue-600 fill-blue-600" : "text-zinc-600"}`} />
            </button>
            <button
              onClick={() => navigate(`/candidate/jobs/${id}/apply`)}
              className="flex-1 sm:flex-none px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base"
            >
              Apply Now
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 min-w-0">
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-zinc-200">
              <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden">
                {job.companyLogoUrl ? (
                  <img src={job.companyLogoUrl} alt={job.companyName} className="w-full h-full object-cover" />
                ) : (
                  <Building2 className="w-8 h-8 text-white" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg text-zinc-900 mb-1">{job.companyName}</h2>
                <p className="text-sm text-zinc-600">Active hiring campaign</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-zinc-400 mt-0.5" />
                <div>
                  <div className="text-sm text-zinc-600">Location</div>
                  <div className="text-sm text-zinc-900">{job.location} ({job.workMode})</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Briefcase className="w-5 h-5 text-zinc-400 mt-0.5" />
                <div>
                  <div className="text-sm text-zinc-600">Employment Type</div>
                  <div className="text-sm text-zinc-900">{job.employmentType}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <DollarSign className="w-5 h-5 text-zinc-400 mt-0.5" />
                <div>
                  <div className="text-sm text-zinc-600">Salary Range</div>
                  <div className="text-sm text-zinc-900">{formatSalary(job.salaryMin, job.salaryMax)}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-zinc-400 mt-0.5" />
                <div>
                  <div className="text-sm text-zinc-600">Posted</div>
                  <div className="text-sm text-zinc-900">{relativeTime(job.postedAt ?? job.createdAt)}</div>
                </div>
              </div>
            </div>

            {job.description && (
              <div className="mb-6">
                <h3 className="text-sm text-zinc-900 mb-2">About this role</h3>
                <p className="text-sm text-zinc-700 whitespace-pre-line">{job.description}</p>
              </div>
            )}

            {job.responsibilities && (
              <div className="mb-6">
                <h3 className="text-sm text-zinc-900 mb-2">Responsibilities</h3>
                <p className="text-sm text-zinc-700 whitespace-pre-line">{job.responsibilities}</p>
              </div>
            )}

            {job.requiredSkills && job.requiredSkills.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm text-zinc-900 mb-2">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.map((s) => (
                    <span key={s.id} className="px-3 py-1.5 bg-blue-50 text-blue-700 text-sm rounded-lg">{s.skillName}</span>
                  ))}
                </div>
              </div>
            )}

            {job.preferredSkills && job.preferredSkills.length > 0 && (
              <div>
                <h3 className="text-sm text-zinc-900 mb-2">Preferred Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {job.preferredSkills.map((s) => (
                    <span key={s.id} className="px-3 py-1.5 bg-zinc-50 text-zinc-700 text-sm rounded-lg">{s.skillName}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
            <h3 className="text-sm text-zinc-900 mb-4">Application Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3 py-2 border-b border-zinc-100">
                <span className="text-zinc-600">Deadline</span>
                <span className="text-zinc-900">{job.applicationDeadline?.slice(0, 10)}</span>
              </div>
              {job.numberOfPositions !== undefined && (
                <div className="flex items-center justify-between gap-3 py-2 border-b border-zinc-100">
                  <span className="text-zinc-600">Positions</span>
                  <span className="text-zinc-900">{job.numberOfPositions}</span>
                </div>
              )}
              <div className="flex items-center justify-between gap-3 py-2 border-b border-zinc-100">
                <span className="text-zinc-600">Status</span>
                <span className="text-zinc-900">{job.status}</span>
              </div>
              {job.requireAssessment !== undefined && (
                <div className="flex items-center justify-between gap-3 py-2">
                  <span className="text-zinc-600">Assessment required</span>
                  <span className="text-zinc-900">{job.requireAssessment ? "Yes" : "No"}</span>
                </div>
              )}
            </div>
            <button
              onClick={() => navigate(`/candidate/jobs/${id}/apply`)}
              className="w-full mt-4 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm transition-colors"
            >
              Apply Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

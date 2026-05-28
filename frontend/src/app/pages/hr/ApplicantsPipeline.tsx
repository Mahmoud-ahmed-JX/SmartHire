import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Search, Filter, Download, Mail } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

interface ApplicantRow {
  id: string;
  candidateId?: string;
  candidateName: string;
  email: string;
  appliedAt: string;
  overallScore?: number;
  technicalScore?: number;
  softSkillsScore?: number;
  status: string;
  experienceYears?: number;
}

interface CampaignSummary {
  id: string;
  title: string;
  totalApplicants?: number;
}

const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  Qualified: { label: "qualified", cls: "bg-green-50 text-green-700" },
  Shortlisted: { label: "shortlisted", cls: "bg-green-50 text-green-700" },
  Hired: { label: "hired", cls: "bg-green-50 text-green-700" },
  Submitted: { label: "submitted", cls: "bg-amber-50 text-amber-700" },
  AssessmentPending: { label: "assessment pending", cls: "bg-amber-50 text-amber-700" },
  AssessmentCompleted: { label: "assessment completed", cls: "bg-indigo-50 text-indigo-700" },
  Rejected: { label: "rejected", cls: "bg-red-50 text-red-700" },
  Withdrawn: { label: "withdrawn", cls: "bg-zinc-100 text-zinc-600" },
};

export default function ApplicantsPipeline() {
  const { id: campaignId = "" } = useParams<{ id: string }>();
  const { data: applicantsRaw, loading, error } =
    useApiData<PagedOrArray<ApplicantRow>>(ENDPOINTS.HR.APPLICANTS(campaignId));
  const { data: campaign } = useApiData<CampaignSummary>(ENDPOINTS.HR.CAMPAIGN(campaignId));
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "Qualified" | "Submitted" | "Rejected">("all");

  const applicants: ApplicantRow[] = useMemo(() => {
    if (!applicantsRaw) return [];
    return Array.isArray(applicantsRaw) ? applicantsRaw : applicantsRaw.items ?? [];
  }, [applicantsRaw]);

  const counts = useMemo(() => {
    const c = { all: applicants.length, Qualified: 0, Submitted: 0, Rejected: 0 };
    applicants.forEach((a) => {
      if (a.status === "Qualified" || a.status === "Shortlisted" || a.status === "Hired") c.Qualified++;
      else if (a.status === "Rejected" || a.status === "Withdrawn") c.Rejected++;
      else c.Submitted++;
    });
    return c;
  }, [applicants]);

  const filtered = useMemo(() => {
    return applicants.filter((a) => {
      if (statusFilter === "Qualified" && !(a.status === "Qualified" || a.status === "Shortlisted" || a.status === "Hired")) return false;
      if (statusFilter === "Submitted" && !(a.status === "Submitted" || a.status === "AssessmentPending" || a.status === "AssessmentCompleted")) return false;
      if (statusFilter === "Rejected" && !(a.status === "Rejected" || a.status === "Withdrawn")) return false;
      if (search) {
        const term = search.toLowerCase();
        if (!a.candidateName.toLowerCase().includes(term) && !a.email.toLowerCase().includes(term)) return false;
      }
      return true;
    });
  }, [applicants, statusFilter, search]);

  const exportCsv = () => {
    const header = ["Name", "Email", "Status", "Applied", "Overall", "Technical", "SoftSkills", "ExperienceYears"];
    const rows = filtered.map((a) => [
      a.candidateName, a.email, a.status, a.appliedAt?.slice(0, 10) ?? "",
      Math.round(a.overallScore ?? 0), Math.round(a.technicalScore ?? 0), Math.round(a.softSkillsScore ?? 0), a.experienceYears ?? "",
    ]);
    const csv = [header, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `applicants-${campaignId}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <Link to={`/hr/campaigns/${campaignId}`} className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Campaign
        </Link>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl text-zinc-900">Applicants Pipeline</h1>
            <p className="text-zinc-600 mt-1">
              {campaign?.title ?? "Campaign"} • {applicants.length} applicant{applicants.length === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={exportCsv} className="flex items-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors">
              <Download className="w-4 h-4" />
              Export
            </button>
            <a
              href={`mailto:?bcc=${encodeURIComponent(filtered.map((a) => a.email).join(","))}&subject=${encodeURIComponent("Regarding your application — " + (campaign?.title ?? ""))}`}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Mail className="w-4 h-4" />
              Send Email
            </a>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200">
        <div className="p-4 border-b border-zinc-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search applicants…"
              className="w-full pl-10 pr-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors">
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filter</span>
          </button>
        </div>

        <div className="p-4 flex items-center gap-2 border-b border-zinc-200 overflow-x-auto">
          <button onClick={() => setStatusFilter("all")} className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap ${statusFilter === "all" ? "bg-blue-50 text-blue-600" : "text-zinc-700 hover:bg-zinc-50"}`}>
            All ({counts.all})
          </button>
          <button onClick={() => setStatusFilter("Qualified")} className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap ${statusFilter === "Qualified" ? "bg-blue-50 text-blue-600" : "text-zinc-700 hover:bg-zinc-50"}`}>
            Qualified ({counts.Qualified})
          </button>
          <button onClick={() => setStatusFilter("Submitted")} className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap ${statusFilter === "Submitted" ? "bg-blue-50 text-blue-600" : "text-zinc-700 hover:bg-zinc-50"}`}>
            Under Review ({counts.Submitted})
          </button>
          <button onClick={() => setStatusFilter("Rejected")} className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap ${statusFilter === "Rejected" ? "bg-blue-50 text-blue-600" : "text-zinc-700 hover:bg-zinc-50"}`}>
            Rejected ({counts.Rejected})
          </button>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-zinc-500">Loading applicants…</div>
        ) : error ? (
          <div className="p-10 text-center text-sm text-red-600">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">
            {applicants.length === 0 ? "No applicants yet for this campaign." : "No applicants match your filters."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead className="border-b border-zinc-200">
                <tr>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Candidate</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Applied</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Overall</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Technical</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Soft Skills</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Status</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((applicant) => {
                  const config = STATUS_LABEL[applicant.status] ?? { label: applicant.status.toLowerCase(), cls: "bg-zinc-100 text-zinc-700" };
                  const overall = Math.round(applicant.overallScore ?? 0);
                  return (
                    <tr key={applicant.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                      <td className="px-4 sm:px-6 py-4">
                        <div>
                          <div className="text-sm text-zinc-900">{applicant.candidateName}</div>
                          <div className="text-xs text-zinc-500">{applicant.email}</div>
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-xs sm:text-sm text-zinc-600">{applicant.appliedAt?.slice(0, 10)}</td>
                      <td className="px-4 sm:px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="text-sm text-zinc-900">{overall}%</div>
                          <div className="w-12 h-1.5 bg-zinc-200 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${overall}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-sm text-zinc-900">{Math.round(applicant.technicalScore ?? 0)}%</td>
                      <td className="px-4 sm:px-6 py-4 text-sm text-zinc-900">{Math.round(applicant.softSkillsScore ?? 0)}%</td>
                      <td className="px-4 sm:px-6 py-4">
                        <span className={`px-2 py-1 text-xs rounded whitespace-nowrap ${config.cls}`}>{config.label}</span>
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        <Link to={`/hr/campaigns/${campaignId}/applicants/${applicant.id}`} className="text-sm text-blue-600 hover:text-blue-700">
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

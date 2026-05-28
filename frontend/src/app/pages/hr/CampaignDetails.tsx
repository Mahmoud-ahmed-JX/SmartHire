import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Edit, Users, TrendingUp, Clock, Target, FileText, Calendar, Bell, CheckCircle2, XCircle, Plus } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { useToast } from "../../components/Toast";
import type { HiringCampaign } from "../../../types";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

interface CampaignDetailExtra extends HiringCampaign {
  linkedAssessmentId?: string;
  linkedAssessmentName?: string;
  totalApplicants?: number;
  qualifiedApplicants?: number;
  underReviewApplicants?: number;
  rejectedApplicants?: number;
  completionRate?: number;
  passRate?: number;
}

interface ApplicantRow {
  id: string;
  status: string;
}

export default function CampaignDetails() {
  const { id = "" } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const { data: campaign, loading, error } = useApiData<CampaignDetailExtra>(ENDPOINTS.HR.CAMPAIGN(id));
  const { data: applicantsRaw } = useApiData<PagedOrArray<ApplicantRow>>(ENDPOINTS.HR.APPLICANTS(id));

  const applicants = useMemo<ApplicantRow[]>(() => {
    if (!applicantsRaw) return [];
    return Array.isArray(applicantsRaw) ? applicantsRaw : applicantsRaw.items ?? [];
  }, [applicantsRaw]);

  const stats = useMemo(() => {
    if (campaign?.totalApplicants !== undefined) {
      return {
        total: campaign.totalApplicants ?? 0,
        qualified: campaign.qualifiedApplicants ?? 0,
        underReview: campaign.underReviewApplicants ?? 0,
        rejected: campaign.rejectedApplicants ?? 0,
      };
    }
    const s = { total: applicants.length, qualified: 0, underReview: 0, rejected: 0 };
    applicants.forEach((a) => {
      if (a.status === "Qualified" || a.status === "Shortlisted" || a.status === "Hired") s.qualified++;
      else if (a.status === "Rejected" || a.status === "Withdrawn") s.rejected++;
      else s.underReview++;
    });
    return s;
  }, [applicants, campaign]);

  const statusData = [
    { name: "Qualified", value: stats.qualified, color: "#22c55e" },
    { name: "Under Review", value: stats.underReview, color: "#f59e0b" },
    { name: "Rejected", value: stats.rejected, color: "#ef4444" },
  ];
  const passRate = stats.total > 0 ? ((stats.qualified / stats.total) * 100).toFixed(1) : "0.0";

  const handleNotifyApplicants = async () => {
    try {
      await api.post(ENDPOINTS.HR.NOTIFY_APPLICANTS(id));
      showToast("Assessment notifications sent", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Notification failed", "error");
    }
  };

  if (loading) return <div className="p-8 text-center text-sm text-zinc-500">Loading campaign…</div>;
  if (error) return <div className="p-8 text-center text-sm text-red-600">{error}</div>;
  if (!campaign) return <div className="p-8 text-center text-sm text-zinc-500">Campaign not found.</div>;

  const hasLinkedAssessment = Boolean(campaign.linkedAssessmentId);
  const fmtSalary = campaign.salaryMin && campaign.salaryMax
    ? `$${campaign.salaryMin.toLocaleString()} - $${campaign.salaryMax.toLocaleString()}`
    : campaign.salaryMin ? `From $${campaign.salaryMin.toLocaleString()}` : "Not disclosed";

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <Link to="/hr/campaigns" className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4 text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to Campaigns
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl text-zinc-900">{campaign.title}</h1>
            <p className="text-sm sm:text-base text-zinc-600 mt-1">
              {campaign.department && `${campaign.department} • `}Posted {campaign.createdAt?.slice(0, 10)} • Status: {campaign.status}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link to={`/hr/campaigns/${id}/edit`} className="flex items-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors text-sm">
              <Edit className="w-4 h-4" />
              <span className="hidden sm:inline">Edit Campaign</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4 sm:p-6 mb-6 sm:mb-8">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg text-zinc-900 mb-1">Assessment Configuration</h2>
              <p className="text-xs sm:text-sm text-zinc-600">
                {hasLinkedAssessment ? "Assessment is linked and active for this campaign" : "No assessment linked to this campaign yet"}
              </p>
            </div>
          </div>
          {hasLinkedAssessment ? (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span className="text-sm text-green-700">Active</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <XCircle className="w-5 h-5 text-zinc-400" />
              <span className="text-sm text-zinc-600">Not Configured</span>
            </div>
          )}
        </div>

        {hasLinkedAssessment ? (
          <div className="bg-white rounded-lg p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-200">
              <div>
                <div className="text-sm text-zinc-600 mb-1">Linked Assessment</div>
                <Link to={`/hr/assessments/${campaign.linkedAssessmentId}`} className="text-base text-blue-600 hover:text-blue-700">
                  {campaign.linkedAssessmentName ?? "View assessment"}
                </Link>
              </div>
              <Link to={`/hr/assessments?campaignId=${id}`} className="px-4 py-2 text-sm border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap">
                Change Assessment
              </Link>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-2">
              <Link to={`/hr/assessments/${campaign.linkedAssessmentId}/edit`} className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                <Edit className="w-4 h-4" />
                Edit Assessment
              </Link>
              <button onClick={handleNotifyApplicants} className="flex items-center justify-center gap-2 px-4 py-2 border border-green-300 text-green-700 rounded-lg hover:bg-green-50 transition-colors text-sm">
                <Bell className="w-4 h-4" />
                Notify Applicants
              </button>
              <Link to={`/hr/campaigns/${id}/thresholds`} className="flex items-center justify-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-sm">
                Configure Thresholds
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg p-6 text-center">
            <p className="text-sm text-zinc-600 mb-4">Link an existing assessment or create a new one to evaluate candidates for this campaign.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to={`/hr/assessments?campaignId=${id}`} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                <FileText className="w-4 h-4" />
                Select from Library
              </Link>
              <Link to={`/hr/assessments/create?campaignId=${id}`} className="flex items-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-sm">
                <Plus className="w-4 h-4" />
                Create New Assessment
              </Link>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">{stats.total}</div>
          <div className="text-sm text-zinc-600">Total Applicants</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-4">
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">{stats.qualified}</div>
          <div className="text-sm text-zinc-600">Qualified</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center mb-4">
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">{stats.underReview}</div>
          <div className="text-sm text-zinc-600">Under Review</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
            <Target className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">{passRate}%</div>
          <div className="text-sm text-zinc-600">Pass Rate</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
        <div className="lg:col-span-2 bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <h2 className="text-lg text-zinc-900 mb-6">Job Description</h2>
          <div className="space-y-4 text-sm text-zinc-700">
            {campaign.description && <p className="whitespace-pre-line">{campaign.description}</p>}
            {campaign.responsibilities && (
              <div>
                <h3 className="text-zinc-900 mb-2">Key Responsibilities:</h3>
                <p className="whitespace-pre-line">{campaign.responsibilities}</p>
              </div>
            )}
            {campaign.benefits && (
              <div>
                <h3 className="text-zinc-900 mb-2">Benefits:</h3>
                <p className="whitespace-pre-line">{campaign.benefits}</p>
              </div>
            )}
            {campaign.requiredSkills && campaign.requiredSkills.length > 0 && (
              <div>
                <h3 className="text-zinc-900 mb-2">Required Skills:</h3>
                <div className="flex flex-wrap gap-2">
                  {campaign.requiredSkills.map((s) => (
                    <span key={s.id} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">{s.skillName}</span>
                  ))}
                </div>
              </div>
            )}
            {campaign.preferredSkills && campaign.preferredSkills.length > 0 && (
              <div>
                <h3 className="text-zinc-900 mb-2">Preferred Skills:</h3>
                <div className="flex flex-wrap gap-2">
                  {campaign.preferredSkills.map((s) => (
                    <span key={s.id} className="px-2 py-1 bg-zinc-50 text-zinc-700 text-xs rounded">{s.skillName}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-6 border-t border-zinc-200 grid grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-zinc-600 mb-1">Location</div>
              <div className="text-sm text-zinc-900">{campaign.location} ({campaign.workMode})</div>
            </div>
            <div>
              <div className="text-sm text-zinc-600 mb-1">Employment Type</div>
              <div className="text-sm text-zinc-900">{campaign.employmentType}</div>
            </div>
            <div>
              <div className="text-sm text-zinc-600 mb-1">Salary Range</div>
              <div className="text-sm text-zinc-900">{fmtSalary}</div>
            </div>
            <div>
              <div className="text-sm text-zinc-600 mb-1">Deadline</div>
              <div className="text-sm text-zinc-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-zinc-500" />
                {campaign.applicationDeadline?.slice(0, 10)}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Applicant Status</h2>
            {stats.total > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value">
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-4">
                  {statusData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-zinc-700">{item.name}</span>
                      </div>
                      <span className="text-zinc-900">{item.value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center text-sm text-zinc-500 py-8">No applicants yet</div>
            )}
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <Link to={`/hr/campaigns/${id}/applicants`} className="block px-4 py-2 bg-blue-600 text-white text-center rounded-lg hover:bg-blue-700 transition-colors text-sm">
                View All Applicants
              </Link>
              <Link to={`/hr/campaigns/${id}/shortlist`} className="block px-4 py-2 border border-zinc-300 text-zinc-700 text-center rounded-lg hover:bg-zinc-50 transition-colors text-sm">
                View Shortlist
              </Link>
              <Link to={`/hr/campaigns/${id}/compare`} className="block px-4 py-2 border border-zinc-300 text-zinc-700 text-center rounded-lg hover:bg-zinc-50 transition-colors text-sm">
                Compare Candidates
              </Link>
              <Link to={`/hr/campaigns/${id}/thresholds`} className="block px-4 py-2 border border-zinc-300 text-zinc-700 text-center rounded-lg hover:bg-zinc-50 transition-colors text-sm">
                Threshold Rules
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

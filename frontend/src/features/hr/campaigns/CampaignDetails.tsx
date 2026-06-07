import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Edit, Users, TrendingUp, Clock, Target, FileText, Calendar, Bell, CheckCircle2, XCircle, Plus, Link2, Unlink } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { useToast } from "../../../app/components/Toast";
import type { HiringCampaign } from "../../../types";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

interface CampaignDetailExtra extends HiringCampaign {
  linkedAssessmentId?: string;
  linkedAssessmentName?: string;
  linkedAssessmentStartDate?: string;
  linkedAssessmentEndDate?: string;
  linkedAssessmentAttemptsAllowed?: number;
  totalApplicants?: number;
  qualifiedApplicants?: number;
  underReviewApplicants?: number;
  rejectedApplicants?: number;
  completionRate?: number;
  passRate?: number;
}

interface ApplicantRow { id: string; status: string; }
interface PublishedAssessment { id: string; name: string; durationMinutes: number; difficulty: string; totalQuestions?: number; }
interface CampaignAnalyticsDto { campaignId: string; campaignTitle: string; totalApplicants: number; totalAttempts: number; completionRate: number; passRate: number; averageScore: number; integrityFlagRate: number; }

function today() { return new Date().toISOString().slice(0, 16); }
function inDays(n: number) {
  const d = new Date(); d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 16);
}

export default function CampaignDetails() {
  const { id = "" } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const { data: campaign, loading, error, refetch } = useApiData<CampaignDetailExtra>(ENDPOINTS.HR.CAMPAIGN(id));
  const { data: applicantsRaw } = useApiData<PagedOrArray<ApplicantRow>>(ENDPOINTS.HR.APPLICANTS(id));
  const { data: campaignAnalytics } = useApiData<CampaignAnalyticsDto>(ENDPOINTS.HR.CAMPAIGN_ANALYTICS(id));

  const applicants = useMemo<ApplicantRow[]>(() => {
    if (!applicantsRaw) return [];
    return Array.isArray(applicantsRaw) ? applicantsRaw : applicantsRaw.items ?? [];
  }, [applicantsRaw]);

  // Link modal state
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkForm, setLinkForm] = useState({
    assessmentId: "",
    startDateTime: today(),
    endDateTime: inDays(30),
    attemptsAllowed: 1,
  });
  const [linking, setLinking] = useState(false);
  const [unlinking, setUnlinking] = useState(false);

  // Only fetch published assessments when modal is open
  const { data: assessmentsRaw } = useApiData<PagedOrArray<PublishedAssessment>>(
    ENDPOINTS.HR.ASSESSMENTS,
    { enabled: showLinkModal }
  );
  const publishedAssessments = useMemo<PublishedAssessment[]>(() => {
    const all = assessmentsRaw
      ? Array.isArray(assessmentsRaw) ? assessmentsRaw : (assessmentsRaw as any).items ?? []
      : [];
    return all.filter((a: any) => a.status === "Published");
  }, [assessmentsRaw]);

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

  const handleLink = async () => {
    if (!linkForm.assessmentId) { showToast("Select an assessment", "error"); return; }
    setLinking(true);
    try {
      await api.post(ENDPOINTS.HR.LINK_ASSESSMENT(id), {
        assessmentId: linkForm.assessmentId,
        startDateTime: linkForm.startDateTime,
        endDateTime: linkForm.endDateTime,
        attemptsAllowed: linkForm.attemptsAllowed,
      });
      showToast("Assessment linked successfully", "success");
      setShowLinkModal(false);
      refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Link failed", "error");
    } finally {
      setLinking(false);
    }
  };

  const handleUnlink = async () => {
    if (!window.confirm("Unlink this assessment from the campaign?")) return;
    setUnlinking(true);
    try {
      await api.delete(ENDPOINTS.HR.UNLINK_ASSESSMENT(id));
      showToast("Assessment unlinked", "success");
      refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Unlink failed", "error");
    } finally {
      setUnlinking(false);
    }
  };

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
  const passRate = stats.total > 0 ? ((stats.qualified / stats.total) * 100).toFixed(1) : "0.0";
  const fmtSalary = campaign.salaryMin && campaign.salaryMax
    ? `$${campaign.salaryMin.toLocaleString()} - $${campaign.salaryMax.toLocaleString()}`
    : campaign.salaryMin ? `From $${campaign.salaryMin.toLocaleString()}` : "Not disclosed";
  const statusData = [
    { name: "Qualified", value: stats.qualified, color: "#22c55e" },
    { name: "Under Review", value: stats.underReview, color: "#f59e0b" },
    { name: "Rejected", value: stats.rejected, color: "#ef4444" },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Link Assessment Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-zinc-200 w-full max-w-lg max-h-[calc(100vh-2rem)] overflow-auto p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg text-zinc-900">Link Assessment</h2>
              <button onClick={() => setShowLinkModal(false)} className="text-zinc-400 hover:text-zinc-700 text-xl leading-none">×</button>
            </div>

            <div>
              <label className="block text-sm text-zinc-700 mb-1">Assessment <span className="text-zinc-400">(Published only)</span></label>
              {publishedAssessments.length === 0 ? (
                <p className="text-sm text-zinc-500 py-2">No published assessments available. <Link to="/hr/assessments" className="text-blue-600 hover:text-blue-700">Create one first.</Link></p>
              ) : (
                <select
                  value={linkForm.assessmentId}
                  onChange={(e) => setLinkForm({ ...linkForm, assessmentId: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select an assessment…</option>
                  {publishedAssessments.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.durationMinutes} min · {a.difficulty}{a.totalQuestions ? ` · ${a.totalQuestions}Q` : ""})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-zinc-700 mb-1">Start Date & Time</label>
                <input
                  type="datetime-local"
                  value={linkForm.startDateTime}
                  onChange={(e) => setLinkForm({ ...linkForm, startDateTime: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-700 mb-1">End Date & Time</label>
                <input
                  type="datetime-local"
                  value={linkForm.endDateTime}
                  onChange={(e) => setLinkForm({ ...linkForm, endDateTime: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-zinc-700 mb-1">Attempts Allowed</label>
              <input
                type="number"
                min={1}
                max={5}
                value={linkForm.attemptsAllowed}
                onChange={(e) => setLinkForm({ ...linkForm, attemptsAllowed: Math.max(1, parseInt(e.target.value) || 1) })}
                className="w-32 px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3 pt-2 border-t border-zinc-200">
              <button onClick={() => setShowLinkModal(false)} className="w-full sm:w-auto px-4 py-2 border border-zinc-300 rounded-lg text-sm hover:bg-zinc-50 transition-colors">
                Cancel
              </button>
              <button
                onClick={handleLink}
                disabled={linking || !linkForm.assessmentId}
                className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <Link2 className="w-4 h-4" />
                {linking ? "Linking…" : "Link Assessment"}
              </button>
            </div>
          </div>
        </div>
      )}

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
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Link to={`/hr/campaigns/${id}/edit`} className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors text-sm">
              <Edit className="w-4 h-4" />
              <span className="hidden sm:inline">Edit Campaign</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Assessment Configuration */}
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
              <span className="text-sm text-green-700">Linked</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <XCircle className="w-5 h-5 text-zinc-400" />
              <span className="text-sm text-zinc-600">Not Linked</span>
            </div>
          )}
        </div>

        {hasLinkedAssessment ? (
          <div className="bg-white rounded-lg p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-200">
              <div>
                <div className="text-xs text-zinc-500 mb-1">Linked Assessment</div>
                <Link to={`/hr/assessments/${campaign.linkedAssessmentId}`} className="text-base text-blue-600 hover:text-blue-700">
                  {campaign.linkedAssessmentName ?? "View assessment"}
                </Link>
                {campaign.linkedAssessmentStartDate && (
                  <div className="text-xs text-zinc-500 mt-1">
                    {campaign.linkedAssessmentStartDate.slice(0, 10)} → {campaign.linkedAssessmentEndDate?.slice(0, 10)} · {campaign.linkedAssessmentAttemptsAllowed ?? 1} attempt(s)
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleUnlink}
                disabled={unlinking}
                className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-sm disabled:opacity-50"
              >
                <Unlink className="w-4 h-4" />
                {unlinking ? "Unlinking…" : "Unlink"}
              </button>
              <button
                onClick={() => { setLinkForm({ ...linkForm, assessmentId: "" }); setShowLinkModal(true); }}
                className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-sm"
              >
                <Link2 className="w-4 h-4" />
                Change Assessment
              </button>
              <button onClick={handleNotifyApplicants} className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 border border-green-300 text-green-700 rounded-lg hover:bg-green-50 transition-colors text-sm">
                <Bell className="w-4 h-4" />
                Notify Applicants
              </button>
              <Link to={`/hr/campaigns/${id}/thresholds`} className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-sm">
                Configure Thresholds
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg p-6 text-center">
            <p className="text-sm text-zinc-600 mb-4">Link a published assessment to evaluate candidates for this campaign.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => setShowLinkModal(true)}
                className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                <Link2 className="w-4 h-4" />
                Link Assessment
              </button>
              <Link to="/hr/assessments/create" className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-sm">
                <Plus className="w-4 h-4" />
                Create New Assessment
              </Link>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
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
          <div className="mt-6 pt-6 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              <Link to={`/hr/campaigns/${id}/thresholds`} className="block px-4 py-2 border border-zinc-300 text-zinc-700 text-center rounded-lg hover:bg-zinc-50 transition-colors text-sm">
                Threshold Rules
              </Link>
            </div>
          </div>

          {campaignAnalytics && (
            <div className="bg-white p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-4">Assessment Analytics</h2>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-600">Attempts</span>
                  <span className="text-zinc-900">{campaignAnalytics.totalAttempts}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-600">Completion Rate</span>
                  <span className="text-zinc-900">{campaignAnalytics.completionRate.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-600">Pass Rate</span>
                  <span className="text-zinc-900">{campaignAnalytics.passRate.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-600">Avg Score</span>
                  <span className="text-zinc-900">{campaignAnalytics.averageScore.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-600">Integrity Flags</span>
                  <span className={campaignAnalytics.integrityFlagRate > 20 ? "text-red-600" : "text-zinc-900"}>{campaignAnalytics.integrityFlagRate.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

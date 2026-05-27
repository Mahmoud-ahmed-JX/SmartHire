import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, CheckCircle2, FileText } from "lucide-react";
import { useToast } from "../../components/Toast";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import type { HiringCampaign, EmploymentType, WorkMode } from "../../../types";

interface CampaignForm {
  title: string;
  department: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  location: string;
  salaryMin: string;
  salaryMax: string;
  description: string;
  responsibilities: string;
  benefits: string;
  requiredSkills: string;
  preferredSkills: string;
  requiredExperienceYears: string;
  educationLevel: string;
  applicationDeadline: string;
  numberOfPositions: string;
  requireAssessment: boolean;
  enableAutomaticFiltering: boolean;
  requireCoverLetter: boolean;
  enableBehavioralMonitoring: boolean;
}

const EMPTY: CampaignForm = {
  title: "",
  department: "",
  employmentType: "FullTime",
  workMode: "Onsite",
  location: "",
  salaryMin: "",
  salaryMax: "",
  description: "",
  responsibilities: "",
  benefits: "",
  requiredSkills: "",
  preferredSkills: "",
  requiredExperienceYears: "0",
  educationLevel: "Bachelor's Degree",
  applicationDeadline: "",
  numberOfPositions: "1",
  requireAssessment: true,
  enableAutomaticFiltering: true,
  requireCoverLetter: false,
  enableBehavioralMonitoring: true,
};

export default function CreateCampaign() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { id: editId } = useParams<{ id: string }>();
  const isEdit = Boolean(editId);

  const [step, setStep] = useState(1);
  const [form, setForm] = useState<CampaignForm>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);

  useEffect(() => {
    if (!editId) return;
    api.get<HiringCampaign>(ENDPOINTS.HR.CAMPAIGN(editId))
      .then((c) => {
        setForm({
          title: c.title,
          department: c.department ?? "",
          employmentType: c.employmentType,
          workMode: c.workMode,
          location: c.location ?? "",
          salaryMin: c.salaryMin?.toString() ?? "",
          salaryMax: c.salaryMax?.toString() ?? "",
          description: c.description ?? "",
          responsibilities: c.responsibilities ?? "",
          benefits: c.benefits ?? "",
          requiredSkills: c.requiredSkills?.map((s) => s.skillName).join(", ") ?? "",
          preferredSkills: c.preferredSkills?.map((s) => s.skillName).join(", ") ?? "",
          requiredExperienceYears: c.requiredExperienceYears?.toString() ?? "0",
          educationLevel: c.educationLevel ?? "Bachelor's Degree",
          applicationDeadline: c.applicationDeadline?.slice(0, 10) ?? "",
          numberOfPositions: c.numberOfPositions?.toString() ?? "1",
          requireAssessment: c.requireAssessment,
          enableAutomaticFiltering: c.enableAutomaticFiltering,
          requireCoverLetter: c.requireCoverLetter,
          enableBehavioralMonitoring: c.enableBehavioralMonitoring,
        });
      })
      .catch((err) => showToast(err instanceof Error ? err.message : "Failed to load campaign", "error"));
  }, [editId, showToast]);

  const handleSave = async () => {
    if (!form.title || !form.location || !form.applicationDeadline) {
      showToast("Please fill title, location and deadline", "error");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        department: form.department || undefined,
        employmentType: form.employmentType,
        workMode: form.workMode,
        location: form.location,
        salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
        description: form.description,
        responsibilities: form.responsibilities || undefined,
        benefits: form.benefits || undefined,
        requiredExperienceYears: form.requiredExperienceYears ? Number(form.requiredExperienceYears) : undefined,
        educationLevel: form.educationLevel || undefined,
        requiredSkills: form.requiredSkills.split(",").map((s) => s.trim()).filter(Boolean).map((skillName) => ({ skillName, isRequired: true })),
        preferredSkills: form.preferredSkills.split(",").map((s) => s.trim()).filter(Boolean).map((skillName) => ({ skillName, isRequired: false })),
        applicationDeadline: form.applicationDeadline,
        numberOfPositions: Number(form.numberOfPositions || "1"),
        requireAssessment: form.requireAssessment,
        enableAutomaticFiltering: form.enableAutomaticFiltering,
        requireCoverLetter: form.requireCoverLetter,
        enableBehavioralMonitoring: form.enableBehavioralMonitoring,
      };
      if (isEdit && editId) {
        await api.put(ENDPOINTS.HR.CAMPAIGN(editId), payload);
        showToast("Campaign updated", "success");
        navigate(`/hr/campaigns/${editId}`);
      } else {
        const created = await api.post<HiringCampaign>(ENDPOINTS.HR.CAMPAIGNS, payload);
        setCreatedId(created.id);
        setShowSuccessModal(true);
        showToast("Campaign created", "success");
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAddAssessment = () => {
    setShowSuccessModal(false);
    navigate(createdId ? `/hr/assessments/create?campaignId=${createdId}` : "/hr/assessments/create");
  };

  const handleSkip = () => {
    setShowSuccessModal(false);
    navigate(createdId ? `/hr/campaigns/${createdId}` : "/hr/campaigns");
  };

  const set = <K extends keyof CampaignForm>(k: K, v: CampaignForm[K]) => setForm((prev) => ({ ...prev, [k]: v }));

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <Link to="/hr/campaigns" className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Campaigns
        </Link>
        <h1 className="text-2xl text-zinc-900">{isEdit ? "Edit Campaign" : "Create New Campaign"}</h1>
        <p className="text-zinc-600 mt-1">Set up a hiring campaign for your organization</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-zinc-200 h-fit">
          <div className="space-y-3">
            {[
              { i: 1, title: "Basic Information" },
              { i: 2, title: "Job Details" },
              { i: 3, title: "Requirements" },
              { i: 4, title: "Timeline & Settings" },
            ].map((s) => (
              <button
                key={s.i}
                onClick={() => setStep(s.i)}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${step === s.i ? "bg-blue-50 text-blue-600" : "text-zinc-700 hover:bg-zinc-50"}`}
              >
                <div className="text-sm">Step {s.i}</div>
                <div className="text-xs opacity-75 mt-1">{s.title}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 bg-white p-6 sm:p-8 rounded-xl border border-zinc-200">
          {step === 1 && (
            <div>
              <h2 className="text-xl text-zinc-900 mb-6">Basic Information</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Job Title</label>
                  <input type="text" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g., Senior Frontend Developer" className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Department</label>
                    <input type="text" value={form.department} onChange={(e) => set("department", e.target.value)} placeholder="e.g., Engineering" className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Employment Type</label>
                    <select value={form.employmentType} onChange={(e) => set("employmentType", e.target.value as EmploymentType)} className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="FullTime">Full-time</option>
                      <option value="PartTime">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Internship">Internship</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Location</label>
                    <input type="text" value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="e.g., San Francisco, CA" className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Work Mode</label>
                    <select value={form.workMode} onChange={(e) => set("workMode", e.target.value as WorkMode)} className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="Onsite">Onsite</option>
                      <option value="Remote">Remote</option>
                      <option value="Hybrid">Hybrid</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Salary Min</label>
                    <input type="number" value={form.salaryMin} onChange={(e) => set("salaryMin", e.target.value)} placeholder="80000" className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Salary Max</label>
                    <input type="number" value={form.salaryMax} onChange={(e) => set("salaryMax", e.target.value)} placeholder="120000" className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-xl text-zinc-900 mb-6">Job Details</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Job Description</label>
                  <textarea rows={6} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Describe the role…" className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Key Responsibilities</label>
                  <textarea rows={4} value={form.responsibilities} onChange={(e) => set("responsibilities", e.target.value)} placeholder="List responsibilities (one per line)" className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Benefits &amp; Perks</label>
                  <textarea rows={4} value={form.benefits} onChange={(e) => set("benefits", e.target.value)} placeholder="List benefits" className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-xl text-zinc-900 mb-6">Requirements</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Required Skills (comma-separated)</label>
                  <textarea rows={3} value={form.requiredSkills} onChange={(e) => set("requiredSkills", e.target.value)} placeholder="React, TypeScript, Node.js" className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Preferred Skills (comma-separated)</label>
                  <textarea rows={3} value={form.preferredSkills} onChange={(e) => set("preferredSkills", e.target.value)} placeholder="GraphQL, AWS" className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Years of Experience</label>
                    <input type="number" value={form.requiredExperienceYears} onChange={(e) => set("requiredExperienceYears", e.target.value)} className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Education Level</label>
                    <select value={form.educationLevel} onChange={(e) => set("educationLevel", e.target.value)} className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option>High School</option>
                      <option>Bachelor's Degree</option>
                      <option>Master's Degree</option>
                      <option>PhD</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="text-xl text-zinc-900 mb-6">Timeline &amp; Settings</h2>
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Application Deadline</label>
                    <input type="date" value={form.applicationDeadline} onChange={(e) => set("applicationDeadline", e.target.value)} className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Number of Positions</label>
                    <input type="number" value={form.numberOfPositions} onChange={(e) => set("numberOfPositions", e.target.value)} className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>

                <div className="border-t border-zinc-200 pt-5">
                  <h3 className="text-sm text-zinc-900 mb-4">Assessment Settings</h3>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3">
                      <input type="checkbox" checked={form.requireAssessment} onChange={(e) => set("requireAssessment", e.target.checked)} className="rounded" />
                      <div>
                        <div className="text-sm text-zinc-900">Require assessment</div>
                        <div className="text-xs text-zinc-600">Candidates must complete an assessment to apply</div>
                      </div>
                    </label>
                    <label className="flex items-center gap-3">
                      <input type="checkbox" checked={form.enableAutomaticFiltering} onChange={(e) => set("enableAutomaticFiltering", e.target.checked)} className="rounded" />
                      <div>
                        <div className="text-sm text-zinc-900">Enable automatic filtering</div>
                        <div className="text-xs text-zinc-600">Filter candidates based on threshold rules</div>
                      </div>
                    </label>
                    <label className="flex items-center gap-3">
                      <input type="checkbox" checked={form.requireCoverLetter} onChange={(e) => set("requireCoverLetter", e.target.checked)} className="rounded" />
                      <div>
                        <div className="text-sm text-zinc-900">Require cover letter</div>
                        <div className="text-xs text-zinc-600">Make cover letter mandatory</div>
                      </div>
                    </label>
                    <label className="flex items-center gap-3">
                      <input type="checkbox" checked={form.enableBehavioralMonitoring} onChange={(e) => set("enableBehavioralMonitoring", e.target.checked)} className="rounded" />
                      <div>
                        <div className="text-sm text-zinc-900">Enable behavioral monitoring</div>
                        <div className="text-xs text-zinc-600">Track candidate behavior during assessments</div>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-8 pt-6 border-t border-zinc-200">
            <button onClick={() => setStep(Math.max(1, step - 1))} disabled={step === 1} className="px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              Previous
            </button>

            <div className="flex items-center gap-3">
              {step < 4 ? (
                <button onClick={() => setStep(Math.min(4, step + 1))} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Next
                </button>
              ) : (
                <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50">
                  <Save className="w-4 h-4" />
                  {saving ? "Saving…" : isEdit ? "Save Changes" : "Create Campaign"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl text-zinc-900 mb-2">Campaign Created Successfully!</h2>
              <p className="text-zinc-600">Your hiring campaign is saved as a draft. Link an assessment to publish it.</p>
            </div>
            <div className="space-y-3">
              <button onClick={handleAddAssessment} className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <FileText className="w-5 h-5" />
                Add Assessment Now
              </button>
              <button onClick={handleSkip} className="w-full px-6 py-3 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors">
                Skip (Add Later)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

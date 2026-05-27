import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Eye, CheckCircle2, FileText, X } from "lucide-react";
import { useToast } from "../../components/Toast";

export default function CreateCampaign() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [step, setStep] = useState(1);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleCreateCampaign = () => {
    setShowSuccessModal(true);
    showToast("Campaign created successfully!", "success");
  };

  const handleAddAssessment = () => {
    setShowSuccessModal(false);
    navigate("/hr/assessments/create?campaignId=1");
  };

  const handleSkip = () => {
    setShowSuccessModal(false);
    navigate("/hr/campaigns/1");
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <Link to="/hr/campaigns" className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Campaigns
        </Link>
        <h1 className="text-2xl text-zinc-900">Create New Campaign</h1>
        <p className="text-zinc-600 mt-1">Set up a new hiring campaign for your organization</p>
      </div>

      <div className="grid grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="space-y-3">
            <button
              onClick={() => setStep(1)}
              className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                step === 1 ? "bg-blue-50 text-blue-600" : "text-zinc-700 hover:bg-zinc-50"
              }`}
            >
              <div className="text-sm">Step 1</div>
              <div className="text-xs opacity-75 mt-1">Basic Information</div>
            </button>
            <button
              onClick={() => setStep(2)}
              className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                step === 2 ? "bg-blue-50 text-blue-600" : "text-zinc-700 hover:bg-zinc-50"
              }`}
            >
              <div className="text-sm">Step 2</div>
              <div className="text-xs opacity-75 mt-1">Job Details</div>
            </button>
            <button
              onClick={() => setStep(3)}
              className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                step === 3 ? "bg-blue-50 text-blue-600" : "text-zinc-700 hover:bg-zinc-50"
              }`}
            >
              <div className="text-sm">Step 3</div>
              <div className="text-xs opacity-75 mt-1">Requirements</div>
            </button>
            <button
              onClick={() => setStep(4)}
              className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                step === 4 ? "bg-blue-50 text-blue-600" : "text-zinc-700 hover:bg-zinc-50"
              }`}
            >
              <div className="text-sm">Step 4</div>
              <div className="text-xs opacity-75 mt-1">Timeline & Settings</div>
            </button>
          </div>
        </div>

        <div className="col-span-3 bg-white p-8 rounded-xl border border-zinc-200">
          {step === 1 && (
            <div>
              <h2 className="text-xl text-zinc-900 mb-6">Basic Information</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Job Title</label>
                  <input
                    type="text"
                    placeholder="e.g., Senior Frontend Developer"
                    className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Department</label>
                    <select className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option>Select department</option>
                      <option>Engineering</option>
                      <option>Product</option>
                      <option>Design</option>
                      <option>Marketing</option>
                      <option>Sales</option>
                      <option>Operations</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Employment Type</label>
                    <select className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option>Full-time</option>
                      <option>Part-time</option>
                      <option>Contract</option>
                      <option>Internship</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Location</label>
                    <input
                      type="text"
                      placeholder="e.g., San Francisco, CA"
                      className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Work Mode</label>
                    <select className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option>On-site</option>
                      <option>Remote</option>
                      <option>Hybrid</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Salary Range (Min)</label>
                    <input
                      type="number"
                      placeholder="80000"
                      className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Salary Range (Max)</label>
                    <input
                      type="number"
                      placeholder="120000"
                      className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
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
                  <textarea
                    rows={6}
                    placeholder="Describe the role, responsibilities, and what you're looking for..."
                    className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Key Responsibilities</label>
                  <textarea
                    rows={4}
                    placeholder="List the main responsibilities (one per line)"
                    className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Benefits & Perks</label>
                  <textarea
                    rows={4}
                    placeholder="List benefits and perks offered"
                    className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-xl text-zinc-900 mb-6">Requirements</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Required Skills</label>
                  <textarea
                    rows={4}
                    placeholder="List required skills (e.g., React, TypeScript, Node.js)"
                    className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Preferred Skills</label>
                  <textarea
                    rows={4}
                    placeholder="List nice-to-have skills"
                    className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Years of Experience</label>
                    <select className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option>0-2 years</option>
                      <option>2-5 years</option>
                      <option>5-8 years</option>
                      <option>8+ years</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Education Level</label>
                    <select className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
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
              <h2 className="text-xl text-zinc-900 mb-6">Timeline & Settings</h2>
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Application Deadline</label>
                    <input
                      type="date"
                      className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Number of Positions</label>
                    <input
                      type="number"
                      defaultValue={1}
                      className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="border-t border-zinc-200 pt-5">
                  <h3 className="text-sm text-zinc-900 mb-4">Assessment Settings</h3>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3">
                      <input type="checkbox" defaultChecked className="rounded" />
                      <div>
                        <div className="text-sm text-zinc-900">Require assessment</div>
                        <div className="text-xs text-zinc-600">Candidates must complete an assessment to apply</div>
                      </div>
                    </label>

                    <label className="flex items-center gap-3">
                      <input type="checkbox" defaultChecked className="rounded" />
                      <div>
                        <div className="text-sm text-zinc-900">Enable automatic filtering</div>
                        <div className="text-xs text-zinc-600">Automatically filter candidates based on threshold rules</div>
                      </div>
                    </label>

                    <label className="flex items-center gap-3">
                      <input type="checkbox" className="rounded" />
                      <div>
                        <div className="text-sm text-zinc-900">Require cover letter</div>
                        <div className="text-xs text-zinc-600">Make cover letter mandatory</div>
                      </div>
                    </label>

                    <label className="flex items-center gap-3">
                      <input type="checkbox" defaultChecked className="rounded" />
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

          <div className="flex items-center justify-between mt-8 pt-6 border-t border-zinc-200">
            <button
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
              className="px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>

            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors">
                <Eye className="w-4 h-4" />
                Preview
              </button>

              {step < 4 ? (
                <button
                  onClick={() => setStep(Math.min(4, step + 1))}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={handleCreateCampaign}
                  className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Create Campaign
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl text-zinc-900 mb-2">Campaign Created Successfully!</h2>
              <p className="text-zinc-600">Your hiring campaign is now live and ready to receive applications.</p>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleAddAssessment}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <FileText className="w-5 h-5" />
                Add Assessment Now
              </button>
              <button
                onClick={handleSkip}
                className="w-full px-6 py-3 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors"
              >
                Skip (Add Later)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

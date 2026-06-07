import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Upload, CheckCircle2 } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { useToast } from "../../../app/components/Toast";
import type { CandidateApplication, CandidateDocument, CandidateProfile, Job } from "../../../types";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

interface ApplyResponse {
  id: string;
  campaignId: string;
  assessmentId?: string;
  attemptId?: string;
  status: string;
}

export default function ApplicationFlow() {
  const { id: campaignId = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const { data: job } = useApiData<Job>(ENDPOINTS.JOBS.DETAIL(campaignId));
  const { data: profile } = useApiData<CandidateProfile>(ENDPOINTS.CANDIDATE.PROFILE);
  const { data: docsRaw, refetch: refetchDocs } = useApiData<PagedOrArray<CandidateDocument>>(ENDPOINTS.CANDIDATE.DOCUMENTS);

  const documents: CandidateDocument[] = Array.isArray(docsRaw) ? docsRaw : docsRaw?.items ?? [];

  const [step, setStep] = useState(1);
  const [selectedDocId, setSelectedDocId] = useState<string>("");
  const [coverLetter, setCoverLetter] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ApplyResponse | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (documents.length > 0 && !selectedDocId) {
      const def = documents.find((d) => d.isDefault) ?? documents[0];
      setSelectedDocId(def.id);
    }
  }, [documents, selectedDocId]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      await api.upload(ENDPOINTS.CANDIDATE.UPLOAD_CV, fd);
      showToast("Resume uploaded", "success");
      refetchDocs();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedDocId) {
      showToast("Please upload or select a resume first", "error");
      setStep(2);
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post<ApplyResponse | CandidateApplication>(ENDPOINTS.JOBS.APPLY(campaignId), {
        cvDocumentId: selectedDocId,
        coverLetterText: coverLetter || undefined,
      });
      setResult(res as ApplyResponse);
      setStep(4);
      showToast("Application submitted!", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Submission failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <Link to={`/candidate/jobs/${campaignId}`} className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Job
        </Link>
        <div>
          <h1 className="text-2xl text-zinc-900">Apply to {job?.companyName ?? "this company"}</h1>
          <p className="text-zinc-600 mt-1">{job?.title ?? "Loading…"}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200 h-fit">
          {[
            { i: 1, title: "Review Profile", sub: "Verify your information" },
            { i: 2, title: "Upload Documents", sub: "Resume & cover letter" },
            { i: 3, title: "Submit", sub: "Final review" },
            { i: 4, title: "Done", sub: "" },
          ].map((s) => (
            <div key={s.i} className={`flex items-center gap-3 p-3 rounded-lg mb-2 ${step === s.i ? "bg-blue-50" : step > s.i ? "bg-green-50" : "bg-zinc-50"}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${step === s.i ? "bg-blue-600 text-white" : step > s.i ? "bg-green-600 text-white" : "bg-zinc-200 text-zinc-600"}`}>
                {step > s.i ? <CheckCircle2 className="w-5 h-5" /> : s.i}
              </div>
              <div>
                <div className="text-sm text-zinc-900">{s.title}</div>
                {s.sub && <div className="text-xs text-zinc-600">{s.sub}</div>}
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-3 bg-white p-4 sm:p-8 rounded-xl border border-zinc-200 min-w-0">
          {step === 1 && (
            <div>
              <h2 className="text-xl text-zinc-900 mb-6">Review Your Profile</h2>
              <div className="space-y-6">
                <div className="p-4 border border-zinc-200 rounded-lg">
                  <h3 className="text-sm text-zinc-900 mb-3">Personal Information</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-zinc-600">Name</div>
                      <div className="text-zinc-900">{profile?.firstName} {profile?.lastName}</div>
                    </div>
                    <div>
                      <div className="text-zinc-600">Email</div>
                      <div className="text-zinc-900">{profile?.email ?? "—"}</div>
                    </div>
                    <div>
                      <div className="text-zinc-600">Phone</div>
                      <div className="text-zinc-900">{profile?.phone ?? "—"}</div>
                    </div>
                    <div>
                      <div className="text-zinc-600">Location</div>
                      <div className="text-zinc-900">{profile?.location ?? "—"}</div>
                    </div>
                  </div>
                  <Link to="/candidate/profile" className="text-xs text-blue-600 hover:text-blue-700 mt-3 inline-block">Edit profile</Link>
                </div>

                {profile?.skills && profile.skills.length > 0 && (
                  <div className="p-4 border border-zinc-200 rounded-lg">
                    <h3 className="text-sm text-zinc-900 mb-3">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {profile.skills.map((s) => (
                        <span key={s.id} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">{s.skillName}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-xl text-zinc-900 mb-6">Documents</h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm text-zinc-700 mb-3">Resume (Required)</label>
                  {documents.length > 0 && (
                    <div className="mb-3 space-y-2">
                      {documents.map((d) => (
                        <label key={d.id} className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer ${selectedDocId === d.id ? "border-blue-500 bg-blue-50" : "border-zinc-200 hover:bg-zinc-50"}`}>
                          <input type="radio" checked={selectedDocId === d.id} onChange={() => setSelectedDocId(d.id)} />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm text-zinc-900 break-words">{d.originalFileName}</div>
                            <div className="text-xs text-zinc-500">{d.documentType}{d.isDefault ? " • Default" : ""}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                  <label className="border-2 border-dashed border-zinc-300 rounded-lg p-6 text-center hover:bg-zinc-50 transition-colors cursor-pointer block">
                    <Upload className="w-8 h-8 text-zinc-400 mx-auto mb-3" />
                    <div className="text-sm text-zinc-900 mb-1">{uploading ? "Uploading…" : "Click to upload a new resume"}</div>
                    <div className="text-xs text-zinc-600">PDF, DOC, DOCX (max 5MB)</div>
                    <input type="file" accept=".pdf,.doc,.docx" onChange={handleUpload} className="hidden" />
                  </label>
                </div>

                <div>
                  <label className="block text-sm text-zinc-700 mb-3">Cover Letter (Optional)</label>
                  <textarea
                    rows={6}
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Tell them why you're interested in this position…"
                    className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-xl text-zinc-900 mb-6">Review &amp; Submit</h2>
              <div className="space-y-4">
                <div className="p-4 border border-zinc-200 rounded-lg">
                  <h3 className="text-sm text-zinc-900 mb-2">Resume</h3>
                  <p className="text-sm text-zinc-700">{documents.find((d) => d.id === selectedDocId)?.originalFileName ?? "Not selected"}</p>
                </div>
                {coverLetter && (
                  <div className="p-4 border border-zinc-200 rounded-lg">
                    <h3 className="text-sm text-zinc-900 mb-2">Cover Letter</h3>
                    <p className="text-sm text-zinc-700 whitespace-pre-line">{coverLetter}</p>
                  </div>
                )}
                {job?.requireAssessment && (
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-900">
                      This role requires an assessment. After you submit, you'll be able to start it from "My Applications".
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl text-zinc-900 mb-3">Application Submitted!</h2>
              <p className="text-zinc-600 mb-8">Track your application status in "My Applications".</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                {result?.assessmentId && (
                  <button
                    onClick={() => navigate(`/candidate/assessment/${result.assessmentId}?campaignId=${result.campaignId}`)}
                    className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Start Assessment Now
                  </button>
                )}
                <Link to="/candidate/applications" className="w-full sm:w-auto px-6 py-2.5 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-center">
                  View Applications
                </Link>
              </div>
            </div>
          )}

          {step < 4 && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-8 pt-6 border-t border-zinc-200">
              <button onClick={() => setStep(Math.max(1, step - 1))} disabled={step === 1} className="w-full sm:w-auto px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                Previous
              </button>
              {step < 3 ? (
                <button onClick={() => setStep(step + 1)} className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Continue
                </button>
              ) : (
                <button onClick={handleSubmit} disabled={submitting} className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50">
                  {submitting ? "Submitting…" : "Submit Application"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Mail, Phone, MapPin, Upload, Save, FileText, Trash2 } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { useToast } from "../../components/Toast";
import type { CandidateProfile as CandidateProfileDto, CandidateDocument } from "../../../types";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

interface ProfileForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  professionalSummary: string;
  skillLevel: string;
  gitHubUrl: string;
  portfolioUrl: string;
  skills: string;
}

function initials(first?: string, last?: string): string {
  return [first?.[0], last?.[0]].filter(Boolean).join("").toUpperCase() || "?";
}

export default function CandidateProfile() {
  const { showToast } = useToast();
  const { data, loading, refetch } = useApiData<CandidateProfileDto>(ENDPOINTS.CANDIDATE.PROFILE);
  const { data: docsRaw, refetch: refetchDocs } = useApiData<PagedOrArray<CandidateDocument>>(ENDPOINTS.CANDIDATE.DOCUMENTS);
  const [form, setForm] = useState<ProfileForm>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    location: "",
    professionalSummary: "",
    skillLevel: "Intermediate",
    gitHubUrl: "",
    portfolioUrl: "",
    skills: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) {
      setForm({
        firstName: data.firstName ?? "",
        lastName: data.lastName ?? "",
        email: data.email ?? "",
        phone: data.phone ?? "",
        location: data.location ?? "",
        professionalSummary: data.professionalSummary ?? "",
        skillLevel: data.skillLevel ?? "Intermediate",
        gitHubUrl: data.gitHubUrl ?? "",
        portfolioUrl: data.portfolioUrl ?? "",
        skills: data.skills?.map((s) => s.skillName).join(", ") ?? "",
      });
    }
  }, [data]);

  const documents: CandidateDocument[] = Array.isArray(docsRaw) ? docsRaw : docsRaw?.items ?? [];

  const handleSave = async () => {
    setSaving(true);
    try {
      const skillsList = form.skills.split(",").map((s) => s.trim()).filter(Boolean);
      await api.put(ENDPOINTS.CANDIDATE.PROFILE, {
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone || undefined,
        location: form.location || undefined,
        professionalSummary: form.professionalSummary || undefined,
        skillLevel: form.skillLevel,
        gitHubUrl: form.gitHubUrl || undefined,
        portfolioUrl: form.portfolioUrl || undefined,
        skills: skillsList.map((skillName) => ({ skillName })),
      });
      showToast("Profile updated", "success");
      refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append("file", file);
      await api.upload(ENDPOINTS.CANDIDATE.UPLOAD_CV, fd);
      showToast("CV uploaded", "success");
      refetchDocs();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed", "error");
    }
  };

  if (loading) return <div className="p-8 text-center text-sm text-zinc-500">Loading profile…</div>;

  const completion = data?.profileCompletionPercentage ?? Math.round(
    [form.firstName, form.lastName, form.email, form.phone, form.location, form.professionalSummary, form.skills].filter(Boolean).length * 100 / 7
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl text-zinc-900">My Profile</h1>
        <p className="text-zinc-600 mt-1">Manage your personal information and professional details</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-6">Personal Information</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">First Name</label>
                  <input type="text" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Last Name</label>
                  <input type="text" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                    <input type="email" value={form.email} disabled className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg bg-zinc-50 text-zinc-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Phone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                    <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Location</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-zinc-400" />
                  <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Professional Summary</label>
                <textarea rows={4} value={form.professionalSummary} onChange={(e) => setForm({ ...form, professionalSummary: e.target.value })} className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">GitHub URL</label>
                  <input type="url" value={form.gitHubUrl} onChange={(e) => setForm({ ...form, gitHubUrl: e.target.value })} className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Portfolio URL</label>
                  <input type="url" value={form.portfolioUrl} onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })} className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Skill Level</label>
                <select value={form.skillLevel} onChange={(e) => setForm({ ...form, skillLevel: e.target.value })} className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-6">Skills</h2>
            <label className="block text-sm text-zinc-700 mb-2">Technical Skills (comma-separated)</label>
            <textarea
              rows={3}
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              placeholder="React, TypeScript, Node.js"
              className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex flex-wrap gap-2 mt-3">
              {form.skills.split(",").map((s) => s.trim()).filter(Boolean).map((s) => (
                <span key={s} className="px-3 py-1.5 bg-blue-50 text-blue-700 text-sm rounded-lg">{s}</span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50">
              <Save className="w-4 h-4" />
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl text-white">{initials(form.firstName, form.lastName)}</span>
            </div>
            <div className="text-center">
              <h3 className="text-lg text-zinc-900 mb-1">{form.firstName} {form.lastName}</h3>
              <p className="text-sm text-zinc-600">{form.skillLevel} candidate</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h3 className="text-sm text-zinc-900 mb-4">Profile Completion</h3>
            <div className="mb-3">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-zinc-600">Progress</span>
                <span className="text-zinc-900">{completion}%</span>
              </div>
              <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full" style={{ width: `${completion}%` }} />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h3 className="text-sm text-zinc-900 mb-4">Resume / Documents</h3>
            <div className="space-y-2 mb-3">
              {documents.map((d) => (
                <a key={d.id} href={d.downloadUrl} target="_blank" rel="noreferrer" className="flex items-center gap-3 w-full px-3 py-2 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors">
                  <FileText className="w-4 h-4 text-zinc-400 flex-shrink-0" />
                  <div className="flex-1 text-left min-w-0">
                    <div className="text-sm text-zinc-900 truncate">{d.originalFileName}</div>
                    <div className="text-xs text-zinc-600">{d.documentType}{d.isDefault ? " • Default" : ""}</div>
                  </div>
                </a>
              ))}
              {documents.length === 0 && <p className="text-xs text-zinc-500">No documents uploaded yet.</p>}
            </div>
            <label className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors cursor-pointer">
              <Upload className="w-5 h-5 text-zinc-400" />
              <div className="text-left">
                <div className="text-sm text-zinc-900">Upload Resume</div>
                <div className="text-xs text-zinc-600">PDF, DOC (max 5MB)</div>
              </div>
              <input type="file" accept=".pdf,.doc,.docx" onChange={handleUpload} className="hidden" />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

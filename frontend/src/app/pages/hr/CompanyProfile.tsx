import { useEffect, useState } from "react";
import { Building2, Mail, Globe, MapPin, Save } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { useToast } from "../../components/Toast";
import type { Company } from "../../../types";

const INDUSTRIES = ["Technology", "Finance", "Healthcare", "Education", "Retail", "Manufacturing", "Consulting", "Media & Entertainment", "Real Estate", "Other"];
const SIZES = ["1-10 employees", "11-50 employees", "51-200 employees", "201-500 employees", "501-1000 employees", "1000+ employees"];

interface CompanyForm {
  name: string;
  industry: string;
  companySize: string;
  description: string;
  website: string;
  email: string;
  address: string;
}

export default function CompanyProfile() {
  const { data, loading, error, refetch } = useApiData<Company & { email?: string; address?: string }>(ENDPOINTS.HR.COMPANY);
  const { showToast } = useToast();
  const [form, setForm] = useState<CompanyForm>({
    name: "",
    industry: INDUSTRIES[0],
    companySize: SIZES[0],
    description: "",
    website: "",
    email: "",
    address: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) {
      setForm({
        name: data.name ?? "",
        industry: data.industry ?? INDUSTRIES[0],
        companySize: data.companySize ?? SIZES[0],
        description: data.description ?? "",
        website: data.website ?? "",
        email: data.email ?? "",
        address: data.address ?? "",
      });
    }
  }, [data]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(ENDPOINTS.HR.COMPANY, {
        name: form.name,
        industry: form.industry,
        companySize: form.companySize,
        description: form.description,
        website: form.website || undefined,
      });
      showToast("Company profile updated", "success");
      refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append("file", file);
      await api.upload(ENDPOINTS.HR.UPLOAD_LOGO, fd);
      showToast("Logo updated", "success");
      refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Logo upload failed", "error");
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-sm text-zinc-500">Loading company profile…</div>;
  }
  if (error) {
    return <div className="p-8 text-center text-sm text-red-600">{error}</div>;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl text-zinc-900">Company Profile</h1>
        <p className="text-zinc-600 mt-1">Manage your company information and settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-6">Basic Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-700 mb-2">Company Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Industry</label>
                  <select
                    value={form.industry}
                    onChange={(e) => setForm({ ...form, industry: e.target.value })}
                    className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {INDUSTRIES.map((i) => (
                      <option key={i} value={i}>{i}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Company Size</label>
                  <select
                    value={form.companySize}
                    onChange={(e) => setForm({ ...form, companySize: e.target.value })}
                    className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {SIZES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Description</label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-6">Contact Information</h2>
            <p className="text-xs text-zinc-500 mb-4">
              Note: contact email/address aren't yet persisted on the company DTO (see GAPS.md). Filled values reset on refresh.
            </p>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Website</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                    <input
                      type="url"
                      value={form.website}
                      onChange={(e) => setForm({ ...form, website: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Address</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-zinc-400" />
                  <textarea
                    rows={2}
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <div className="w-20 h-20 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4 overflow-hidden">
              {data?.logoUrl ? (
                <img src={data.logoUrl} alt={form.name} className="w-full h-full object-cover" />
              ) : (
                <Building2 className="w-10 h-10 text-white" />
              )}
            </div>
            <div className="text-center">
              <h3 className="text-lg text-zinc-900 mb-1">{form.name || "Your Company"}</h3>
              <p className="text-sm text-zinc-600">{form.industry}</p>
            </div>
            <label className="block w-full mt-4 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 text-sm transition-colors text-center cursor-pointer">
              Change Logo
              <input type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useMemo } from "react";
import { Link } from "react-router-dom";
import { FileText, Users, Target, ShieldCheck, ArrowRight, Plus } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

interface PracticeAssessment {
  id: string;
  name: string;
  status: string;
}

export default function AdminDashboard() {
  const { data } = useApiData<PagedOrArray<PracticeAssessment>>(ENDPOINTS.ADMIN.PRACTICE_ASSESSMENTS);

  const practice = useMemo<PracticeAssessment[]>(() => {
    if (!data) return [];
    return Array.isArray(data) ? data : data.items ?? [];
  }, [data]);

  const publishedCount = practice.filter((p) => p.status === "Published").length;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl text-zinc-900">Admin Dashboard</h1>
        <p className="text-sm sm:text-base text-zinc-600 mt-1">Platform-level management for SmartHire</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center mb-4">
            <FileText className="w-5 h-5 text-amber-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">{practice.length}</div>
          <div className="text-sm text-zinc-600">Practice Assessments</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-4">
            <Target className="w-5 h-5 text-green-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">{publishedCount}</div>
          <div className="text-sm text-zinc-600">Published</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">—</div>
          <div className="text-sm text-zinc-600">Registered Candidates</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
            <ShieldCheck className="w-5 h-5 text-purple-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">—</div>
          <div className="text-sm text-zinc-600">Active Companies</div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-zinc-200">
        <h2 className="text-lg text-zinc-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/admin/practice-assessments"
            className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <div className="text-sm text-zinc-900">Manage Practice Assessments</div>
                <div className="text-xs text-zinc-600 mt-0.5">Create and publish platform-wide practice tests</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-zinc-400" />
          </Link>
          <Link
            to="/admin/practice-assessments/create"
            className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Plus className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-sm text-zinc-900">Create Practice Assessment</div>
                <div className="text-xs text-zinc-600 mt-0.5">Build a new practice test from scratch or PDF</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-zinc-400" />
          </Link>
        </div>
      </div>
    </div>
  );
}

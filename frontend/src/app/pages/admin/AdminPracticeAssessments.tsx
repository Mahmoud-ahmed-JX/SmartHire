import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, FileText, CheckCircle2, Edit2, Copy, Archive, Eye } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { useToast } from "../../components/Toast";
import type { Assessment } from "../../../types";

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

export default function AdminPracticeAssessments() {
  const { data, loading, error, refetch } = useApiData<PagedOrArray<Assessment>>(ENDPOINTS.ADMIN.PRACTICE_ASSESSMENTS);
  const { showToast } = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "Published" | "Draft">("all");

  const assessments: Assessment[] = useMemo(() => {
    if (!data) return [];
    return Array.isArray(data) ? data : data.items ?? [];
  }, [data]);

  const stats = useMemo(() => {
    const s = { total: assessments.length, published: 0 };
    assessments.forEach((a) => {
      if (a.status === "Published") s.published++;
    });
    return s;
  }, [assessments]);

  const filtered = useMemo(() => {
    return assessments.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (search && !a.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [assessments, statusFilter, search]);

  const act = async (fn: () => Promise<unknown>, msg: string) => {
    try {
      await fn();
      showToast(msg, "success");
      refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Action failed", "error");
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl text-zinc-900">Practice Assessments</h1>
          <p className="text-sm sm:text-base text-zinc-600 mt-1">Platform-wide practice tests available to all candidates</p>
        </div>
        <Link
          to="/admin/practice-assessments/create"
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Create Practice Assessment
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">{stats.total}</div>
              <div className="text-xs text-zinc-600">Total</div>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">{stats.published}</div>
              <div className="text-xs text-zinc-600">Published</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200">
        <div className="p-4 border-b border-zinc-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search practice assessments…"
              className="w-full pl-10 pr-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-zinc-500">Loading…</div>
        ) : error ? (
          <div className="p-10 text-center text-sm text-red-600">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">
            {assessments.length === 0 ? "No practice assessments yet. Create one to get started." : "No assessments match your filters."}
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {filtered.map((a) => {
              const questionCount = a.sections?.reduce((sum, s) => sum + (s.questions?.length ?? 0), 0) ?? 0;
              return (
                <div key={a.id} className="p-4 sm:p-6 hover:bg-zinc-50 transition-colors">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="text-base sm:text-lg text-zinc-900">{a.name}</h3>
                        <span className={`px-2 py-1 text-xs rounded ${a.status === "Published" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                          {a.status}
                        </span>
                        <span className="px-2 py-1 text-xs bg-blue-50 text-blue-700 rounded">{a.difficulty}</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-3">
                        <div>
                          <div className="text-xs text-zinc-500">Questions</div>
                          <div className="text-sm text-zinc-900">{questionCount}</div>
                        </div>
                        <div>
                          <div className="text-xs text-zinc-500">Sections</div>
                          <div className="text-sm text-zinc-900">{a.sections?.length ?? 0}</div>
                        </div>
                        <div>
                          <div className="text-xs text-zinc-500">Duration</div>
                          <div className="text-sm text-zinc-900">{a.durationMinutes} min</div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link to={`/admin/practice-assessments/${a.id}/edit`} className="p-2 hover:bg-zinc-100 rounded-lg" title="Edit">
                        <Edit2 className="w-4 h-4 text-zinc-600" />
                      </Link>
                      <button onClick={() => act(() => api.post(ENDPOINTS.ADMIN.DUPLICATE_PRACTICE(a.id)), "Duplicated")} className="p-2 hover:bg-zinc-100 rounded-lg" title="Duplicate">
                        <Copy className="w-4 h-4 text-zinc-600" />
                      </button>
                      {a.status !== "Published" ? (
                        <button onClick={() => act(() => api.post(ENDPOINTS.ADMIN.PUBLISH_PRACTICE(a.id)), "Published")} className="p-2 hover:bg-green-50 rounded-lg" title="Publish">
                          <Eye className="w-4 h-4 text-green-600" />
                        </button>
                      ) : (
                        <button onClick={() => act(() => api.post(ENDPOINTS.ADMIN.ARCHIVE_PRACTICE(a.id)), "Archived")} className="p-2 hover:bg-amber-50 rounded-lg" title="Archive">
                          <Archive className="w-4 h-4 text-amber-600" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

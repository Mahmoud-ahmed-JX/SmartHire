import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, MoreVertical, Copy, Edit2, Eye, FileText, Briefcase, CheckCircle2, TrendingUp, Archive, Trash2, X, ExternalLink } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { useToast } from "../../../app/components/Toast";
import type { Assessment } from "../../../types";

interface LinkedCampaign {
  campaignId: string;
  title: string;
  isActive: boolean;
  startDateTime: string;
  endDateTime: string;
}

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

export default function AssessmentsListImproved() {
  const { data, loading, error, refetch } = useApiData<PagedOrArray<Assessment>>(ENDPOINTS.HR.ASSESSMENTS);
  const { showToast } = useToast();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "Published" | "Draft" | "Archived">("all");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [linkedCampaignsModal, setLinkedCampaignsModal] = useState<{ assessmentName: string; campaigns: LinkedCampaign[] } | null>(null);
  const [loadingLinked, setLoadingLinked] = useState<string | null>(null);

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

  const handleDuplicate = async (id: string) => {
    try {
      await api.post(ENDPOINTS.HR.DUPLICATE_ASSESSMENT(id));
      showToast("Assessment duplicated", "success");
      refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Duplicate failed", "error");
    }
  };

  const handleArchive = async (id: string) => {
    setOpenMenu(null);
    try {
      await api.post(ENDPOINTS.HR.ARCHIVE_ASSESSMENT(id));
      showToast("Assessment archived", "success");
      refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Archive failed", "error");
    }
  };

  const handleDelete = async (id: string) => {
    setOpenMenu(null);
    if (!window.confirm("Delete this assessment?")) return;
    try {
      await api.delete(ENDPOINTS.HR.ASSESSMENT(id));
      showToast("Assessment deleted", "success");
      refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  const handleShowLinkedCampaigns = async (assessment: Assessment) => {
    setLoadingLinked(assessment.id);
    try {
      const result = await api.get<LinkedCampaign[]>(ENDPOINTS.HR.ASSESSMENT_LINKED_CAMPAIGNS(assessment.id));
      setLinkedCampaignsModal({ assessmentName: assessment.name, campaigns: result });
    } catch {
      showToast("Failed to load linked campaigns", "error");
    } finally {
      setLoadingLinked(null);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl text-zinc-900">Assessments</h1>
          <p className="text-sm sm:text-base text-zinc-600 mt-1">Create, manage, and reuse assessments across campaigns</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Create Assessment
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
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
        <div className="bg-white p-4 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">{assessments.reduce((s, a) => s + ((a as any).linkedCampaignsCount ?? 0), 0)}</div>
              <div className="text-xs text-zinc-600">Linked</div>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">{(() => { const scores = assessments.map(a => (a as any).averageScore).filter((s: any) => s != null); return scores.length > 0 ? (scores.reduce((a: number, b: number) => a + b, 0) / scores.length).toFixed(1) + "%" : "—"; })()}</div>
              <div className="text-xs text-zinc-600">Avg Score</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 mb-6">
        <div className="p-4 border-b border-zinc-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search assessments by name…"
              className="w-full pl-10 pr-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-2 min-w-0">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="w-full sm:w-auto px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
              <option value="Archived">Archived</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-zinc-500">Loading assessments…</div>
        ) : error ? (
          <div className="p-10 text-center text-sm text-red-600">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">
            {assessments.length === 0 ? "No assessments yet. Create one to get started." : "No assessments match your filters."}
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {filtered.map((assessment) => {
              const questionCount = (assessment as any).totalQuestions ?? assessment.sections?.reduce((sum, s) => sum + (s.questions?.length ?? 0), 0) ?? 0;
              return (
                <div key={assessment.id} className="p-4 sm:p-6 hover:bg-zinc-50 transition-colors">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <Link to={`/hr/assessments/${assessment.id}`} className="text-base sm:text-lg text-zinc-900 hover:text-blue-600">
                          {assessment.name}
                        </Link>
                        <span
                          className={`px-2 py-1 text-xs rounded whitespace-nowrap ${
                            assessment.status === "Published" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {assessment.status}
                        </span>
                        <span className="px-2 py-1 text-xs bg-blue-50 text-blue-700 rounded whitespace-nowrap">
                          {assessment.difficulty}
                        </span>
                      </div>

                      {assessment.description && (
                        <p className="text-sm text-zinc-600 mb-2 line-clamp-1">{assessment.description}</p>
                      )}

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-3">
                        <div>
                          <div className="text-xs text-zinc-500">Questions</div>
                          <div className="text-sm text-zinc-900">{questionCount}</div>
                        </div>
                        <div>
                          <div className="text-xs text-zinc-500">Sections</div>
                          <div className="text-sm text-zinc-900">{assessment.sections?.length ?? 0}</div>
                        </div>
                        <div>
                          <div className="text-xs text-zinc-500">Duration</div>
                          <div className="text-sm text-zinc-900">{assessment.durationMinutes} min</div>
                        </div>
                        <div>
                          <div className="text-xs text-zinc-500">Reusable</div>
                          <div className="text-sm text-zinc-900">{assessment.isReusable ? "Yes" : "No"}</div>
                        </div>
                      </div>
                      {(() => {
                        const linkedCount = (assessment as any).linkedCampaignsCount ?? 0;
                        const avgScore = (assessment as any).averageScore;
                        return (
                          <div className="flex flex-wrap gap-2 mt-3">
                            {linkedCount > 0 ? (
                              <button
                                onClick={() => handleShowLinkedCampaigns(assessment)}
                                disabled={loadingLinked === assessment.id}
                                className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded hover:bg-indigo-100 transition-colors cursor-pointer disabled:opacity-60"
                              >
                                <Briefcase className="w-3 h-3" />
                                {loadingLinked === assessment.id ? "Loading…" : `Linked to ${linkedCount} campaign${linkedCount > 1 ? "s" : ""}`}
                              </button>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-zinc-100 text-zinc-500 text-xs rounded">
                                Not linked
                              </span>
                            )}
                            {avgScore != null && (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-amber-50 text-amber-700 text-xs rounded">
                                <TrendingUp className="w-3 h-3" /> Avg {avgScore}%
                              </span>
                            )}
                          </div>
                        );
                      })()}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <Link to={`/hr/assessments/${assessment.id}/preview`} className="p-2 hover:bg-zinc-100 rounded-lg transition-colors" title="Preview">
                        <Eye className="w-4 h-4 text-zinc-600" />
                      </Link>
                      <Link to={`/hr/assessments/${assessment.id}/edit`} className="p-2 hover:bg-zinc-100 rounded-lg transition-colors" title="Edit">
                        <Edit2 className="w-4 h-4 text-zinc-600" />
                      </Link>
                      <button onClick={() => handleDuplicate(assessment.id)} className="p-2 hover:bg-zinc-100 rounded-lg transition-colors" title="Duplicate">
                        <Copy className="w-4 h-4 text-zinc-600" />
                      </button>
                      <div className="relative">
                        <button onClick={() => setOpenMenu(openMenu === assessment.id ? null : assessment.id)} className="p-2 hover:bg-zinc-100 rounded-lg transition-colors">
                          <MoreVertical className="w-4 h-4 text-zinc-400" />
                        </button>
                        {openMenu === assessment.id && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setOpenMenu(null)} />
                            <div className="absolute right-0 mt-1 w-40 bg-white border border-zinc-200 rounded-lg shadow-lg z-20 py-1">
                              <button onClick={() => handleArchive(assessment.id)} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50">
                                <Archive className="w-4 h-4" /> Archive
                              </button>
                              <button onClick={() => handleDelete(assessment.id)} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50">
                                <Trash2 className="w-4 h-4" /> Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {linkedCampaignsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setLinkedCampaignsModal(null)}>
          <div className="bg-white rounded-xl max-w-md w-full max-h-[calc(100vh-2rem)] overflow-auto p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base text-zinc-900">Linked Campaigns</h2>
              <button onClick={() => setLinkedCampaignsModal(null)} className="p-1 hover:bg-zinc-100 rounded">
                <X className="w-4 h-4 text-zinc-500" />
              </button>
            </div>
            <p className="text-xs text-zinc-500 mb-4">{linkedCampaignsModal.assessmentName}</p>
            {linkedCampaignsModal.campaigns.length === 0 ? (
              <p className="text-sm text-zinc-500">No campaigns linked.</p>
            ) : (
              <ul className="space-y-2">
                {linkedCampaignsModal.campaigns.map(c => (
                  <li key={c.campaignId} className={`flex items-start justify-between gap-3 p-3 rounded-lg border ${c.isActive ? "border-indigo-200 bg-indigo-50" : "border-zinc-200 bg-zinc-50"}`}>
                    <div className="min-w-0">
                      <div className="text-sm text-zinc-900">{c.title}</div>
                      <div className="text-xs text-zinc-500">
                        {new Date(c.startDateTime).toLocaleDateString()} – {new Date(c.endDateTime).toLocaleDateString()}
                        {c.isActive && <span className="ml-2 text-indigo-600">Active</span>}
                        {!c.isActive && <span className="ml-2 text-zinc-400">Inactive</span>}
                      </div>
                    </div>
                    <Link
                      to={`/hr/campaigns/${c.campaignId}`}
                      onClick={() => setLinkedCampaignsModal(null)}
                      className="p-1 hover:bg-indigo-100 rounded text-indigo-600 flex-shrink-0"
                      title="Go to campaign"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[calc(100vh-2rem)] overflow-auto p-6">
            <h2 className="text-xl text-zinc-900 mb-4">Create New Assessment</h2>
            <p className="text-sm text-zinc-600 mb-6">Choose how you'd like to start building your assessment</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <Link
                to="/hr/assessments/create"
                className="p-6 border-2 border-zinc-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all group"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors">
                  <Plus className="w-6 h-6 text-blue-600 group-hover:text-white" />
                </div>
                <h3 className="text-sm text-zinc-900 mb-2">From Scratch</h3>
                <p className="text-xs text-zinc-600">Build a completely custom assessment</p>
              </Link>

              <Link
                to="/hr/assessments/create?mode=pdf"
                className="p-6 border-2 border-zinc-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all group"
              >
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-green-600 transition-colors">
                  <FileText className="w-6 h-6 text-green-600 group-hover:text-white" />
                </div>
                <h3 className="text-sm text-zinc-900 mb-2">From PDF / Document</h3>
                <p className="text-xs text-zinc-600">Extract questions from an uploaded file</p>
              </Link>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShowCreateModal(false)}
                className="w-full sm:w-auto px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

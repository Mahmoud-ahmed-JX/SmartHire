import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Search, Filter, MoreVertical, Users, Calendar, TrendingUp, Eye, Edit2, Trash2 } from "lucide-react";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { useToast } from "../../../app/components/Toast";

interface CampaignListItem {
  id: string;
  title: string;
  department?: string;
  status: "Draft" | "Published" | "Closed" | "Archived";
  applicationDeadline: string;
  createdAt?: string;
  postedAt?: string;
  totalApplicants?: number;
  qualifiedApplicants?: number;
}

type PagedOrArray<T> = T[] | { items: T[]; totalCount?: number };

const STATUS_LABEL: Record<string, string> = {
  Published: "active",
  Draft: "draft",
  Closed: "closed",
  Archived: "archived",
};

function statusClass(status: string): string {
  const s = STATUS_LABEL[status] ?? status.toLowerCase();
  if (s === "active") return "bg-green-50 text-green-700";
  if (s === "draft") return "bg-amber-50 text-amber-700";
  return "bg-zinc-100 text-zinc-600";
}

export default function CampaignsList() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { data, loading, error, refetch } = useApiData<PagedOrArray<CampaignListItem>>(ENDPOINTS.HR.CAMPAIGNS);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "Published" | "Draft" | "Closed">("all");
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    setOpenMenu(null);
    if (!window.confirm("Delete this campaign? Draft campaigns only.")) return;
    try {
      await api.delete(ENDPOINTS.HR.CAMPAIGN(id));
      showToast("Campaign deleted", "success");
      refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  const campaigns: CampaignListItem[] = useMemo(() => {
    if (!data) return [];
    return Array.isArray(data) ? data : data.items ?? [];
  }, [data]);

  const counts = useMemo(() => {
    const c = { all: campaigns.length, Published: 0, Draft: 0, Closed: 0 };
    campaigns.forEach((x) => {
      if (x.status === "Published") c.Published++;
      else if (x.status === "Draft") c.Draft++;
      else if (x.status === "Closed" || x.status === "Archived") c.Closed++;
    });
    return c;
  }, [campaigns]);

  const filtered = useMemo(() => {
    return campaigns.filter((c) => {
      if (filter !== "all" && c.status !== filter) {
        if (!(filter === "Closed" && c.status === "Archived")) return false;
      }
      if (search && !c.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [campaigns, filter, search]);

  const totalApplicants = campaigns.reduce((sum, c) => sum + (c.totalApplicants ?? 0), 0);
  const totalQualified = campaigns.reduce((sum, c) => sum + (c.qualifiedApplicants ?? 0), 0);
  const qualRate = totalApplicants > 0 ? ((totalQualified / totalApplicants) * 100).toFixed(1) : "0.0";

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl text-zinc-900">Campaigns</h1>
          <p className="text-sm sm:text-base text-zinc-600 mt-1">Manage your job postings and hiring campaigns</p>
        </div>
        <Link
          to="/hr/campaigns/create"
          className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New Campaign
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 mb-6">
        <div className="p-4 border-b border-zinc-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search campaigns..."
              className="w-full pl-10 pr-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button className="flex items-center justify-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors">
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filter</span>
          </button>
        </div>

        <div className="p-4 flex items-center gap-2 border-b border-zinc-200 overflow-x-auto">
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap ${filter === "all" ? "bg-blue-50 text-blue-600" : "text-zinc-700 hover:bg-zinc-50"}`}
          >
            All ({counts.all})
          </button>
          <button
            onClick={() => setFilter("Published")}
            className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap ${filter === "Published" ? "bg-blue-50 text-blue-600" : "text-zinc-700 hover:bg-zinc-50"}`}
          >
            Active ({counts.Published})
          </button>
          <button
            onClick={() => setFilter("Draft")}
            className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap ${filter === "Draft" ? "bg-blue-50 text-blue-600" : "text-zinc-700 hover:bg-zinc-50"}`}
          >
            Draft ({counts.Draft})
          </button>
          <button
            onClick={() => setFilter("Closed")}
            className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap ${filter === "Closed" ? "bg-blue-50 text-blue-600" : "text-zinc-700 hover:bg-zinc-50"}`}
          >
            Closed ({counts.Closed})
          </button>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-10 text-center text-sm text-zinc-500">Loading campaigns…</div>
          ) : error ? (
            <div className="p-10 text-center text-sm text-red-600">{error}</div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-500">
              {campaigns.length === 0 ? "No campaigns yet. Create one to get started." : "No campaigns match your filters."}
            </div>
          ) : (
            <table className="w-full min-w-[800px]">
              <thead className="border-b border-zinc-200">
                <tr>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Campaign</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Department</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Posted</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Deadline</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Applicants</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Qualified</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600">Status</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs sm:text-sm text-zinc-600"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((campaign) => (
                  <tr key={campaign.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                    <td className="px-4 sm:px-6 py-4">
                      <Link to={`/hr/campaigns/${campaign.id}`} className="text-xs sm:text-sm text-zinc-900 hover:text-blue-600">
                        {campaign.title}
                      </Link>
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-xs sm:text-sm text-zinc-600">{campaign.department ?? "—"}</td>
                    <td className="px-4 sm:px-6 py-4 text-xs sm:text-sm text-zinc-600">
                      {(campaign.postedAt ?? campaign.createdAt ?? "").slice(0, 10) || "—"}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-xs sm:text-sm text-zinc-600">
                      {campaign.applicationDeadline?.slice(0, 10) ?? "—"}
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-zinc-400" />
                        <span className="text-xs sm:text-sm text-zinc-900">{campaign.totalApplicants ?? 0}</span>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span className="text-xs sm:text-sm text-zinc-900">{campaign.qualifiedApplicants ?? 0}</span>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <span className={`px-2 py-1 text-xs rounded whitespace-nowrap ${statusClass(campaign.status)}`}>
                        {STATUS_LABEL[campaign.status] ?? campaign.status.toLowerCase()}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="relative">
                        <button
                          onClick={() => setOpenMenu(openMenu === campaign.id ? null : campaign.id)}
                          className="p-1 hover:bg-zinc-100 rounded"
                        >
                          <MoreVertical className="w-4 h-4 text-zinc-400" />
                        </button>
                        {openMenu === campaign.id && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setOpenMenu(null)} />
                            <div className="absolute right-0 mt-1 w-40 bg-white border border-zinc-200 rounded-lg shadow-lg z-20 py-1">
                              <button onClick={() => { setOpenMenu(null); navigate(`/hr/campaigns/${campaign.id}`); }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50">
                                <Eye className="w-4 h-4" /> View
                              </button>
                              <button onClick={() => { setOpenMenu(null); navigate(`/hr/campaigns/${campaign.id}/edit`); }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50">
                                <Edit2 className="w-4 h-4" /> Edit
                              </button>
                              <button onClick={() => handleDelete(campaign.id)} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50">
                                <Trash2 className="w-4 h-4" /> Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">{campaigns.length}</div>
              <div className="text-sm text-zinc-600">Total Campaigns</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">{totalApplicants.toLocaleString()}</div>
              <div className="text-sm text-zinc-600">Total Applicants</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <div className="text-2xl text-zinc-900">{qualRate}%</div>
              <div className="text-sm text-zinc-600">Qualification Rate</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

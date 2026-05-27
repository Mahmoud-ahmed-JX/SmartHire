import { useState } from "react";
import { Link } from "react-router-dom";
import { PlusIcon, SearchIcon, UsersIcon, TrendingUpIcon, MoreVerticalIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { api } from "../../../services/api";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import EmptyState from "../../../components/EmptyState";
import type { HiringCampaign, CampaignStatus } from "../../../types";
import styles from "./CampaignsList.module.css";

type Filter = "all" | CampaignStatus;

export default function CampaignsList() {
  const { data: campsData, loading, error, refetch } = useApiData<HiringCampaign[] | { items: HiringCampaign[] }>(ENDPOINTS.HR.CAMPAIGNS);
  const campaigns: HiringCampaign[] = Array.isArray(campsData) ? campsData : (campsData as any)?.items ?? [];
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const counts: Record<string, number> = {
    all:       campaigns.length,
    Published: campaigns.filter((c: HiringCampaign) => c.status === "Published").length,
    Draft:     campaigns.filter((c: HiringCampaign) => c.status === "Draft").length,
    Closed:    campaigns.filter((c: HiringCampaign) => c.status === "Closed").length,
    Archived:  campaigns.filter((c: HiringCampaign) => c.status === "Archived").length,
  };

  const visible = campaigns
    .filter((c: HiringCampaign) => filter === "all" || c.status === filter)
    .filter((c: HiringCampaign) => c.title.toLowerCase().includes(search.toLowerCase()));

  async function handleClose(id: string) {
    try { await api.post(ENDPOINTS.HR.CLOSE(id)); refetch(); } catch {}
  }

  if (loading) return <ListSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div><h1 className={styles.pageTitle}>Campaigns</h1><p className={styles.pageSubtitle}>Manage your hiring campaigns</p></div>
        <Link to="/hr/campaigns/create" className={styles.newBtn}><PlusIcon size={16} /> New Campaign</Link>
      </div>

      <div className={styles.filterBar}>
        <div className={styles.tabs}>
          {(["all","Published","Draft","Closed"] as Filter[]).map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`${styles.tab} ${filter === f ? styles.tabActive : ""}`}>
              {f === "all" ? "All" : f} {f === "all" ? `(${counts.all})` : `(${counts[f as CampaignStatus] ?? 0})`}
            </button>
          ))}
        </div>
        <div className={styles.searchWrap}>
          <SearchIcon size={18} className={styles.searchIcon} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search campaigns..." className={styles.searchInput} />
        </div>
      </div>

      {visible.length === 0
        ? <EmptyState icon="📋" title="No campaigns found" description="Create your first campaign to start hiring." actionLabel="Create Campaign" actionTo="/hr/campaigns/create" />
        : (
          <div className={styles.tableCard}>
            <table className={styles.table}>
              <thead><tr><th className={styles.th}>Campaign</th><th className={styles.th}>Status</th><th className={styles.th}>Applicants</th><th className={styles.th}>Deadline</th><th className={styles.th}></th></tr></thead>
              <tbody>
                {visible.map(c => (
                  <tr key={c.id} className={styles.tr}>
                    <td className={styles.td}>
                      <Link to={`/hr/campaigns/${c.id}`} className={styles.campaignLink}>{c.title}</Link>
                      <div className={styles.campaignMeta}>{c.location} · {c.employmentType} · {c.workMode}</div>
                    </td>
                    <td className={styles.td}>
                      <span className={`${styles.status} ${c.status === "Published" ? styles.statusPublished : c.status === "Draft" ? styles.statusDraft : styles.statusClosed}`}>{c.status}</span>
                    </td>
                    <td className={styles.td}>—</td>
                    <td className={styles.td}>{new Date(c.applicationDeadline).toLocaleDateString()}</td>
                    <td className={styles.td}>
                      <div className={styles.actions}>
                        <Link to={`/hr/campaigns/${c.id}`} className={styles.viewBtn}>View</Link>
                        {c.status === "Published" && <button onClick={() => handleClose(c.id)} className={styles.closeBtn}>Close</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      }
    </div>
  );
}

import { Link } from "react-router-dom";
import { AlertTriangleIcon, ShieldCheckIcon, ArrowRightIcon, BriefcaseIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import type { Job } from "../../../types";
import styles from "./BehavioralAnalytics.module.css";

interface BehavioralAnalyticsDto {
  totalFlags: number;
  flagRate: number;
  highSeverityFlags: number;
  mediumSeverityFlags: number;
  lowSeverityFlags: number;
}

export default function BehavioralAnalytics() {
  const { data: stats, loading: ls, error: es, refetch } = useApiData<BehavioralAnalyticsDto>(
    ENDPOINTS.HR.ANALYTICS_BEHAVIORAL
  );
  const { data: campaignsData, loading: lc, error: ec } = useApiData<{ items: Job[] }>(
    ENDPOINTS.HR.CAMPAIGNS
  );
  const campaigns = campaignsData?.items ?? [];

  if (ls || lc) return <ListSkeleton />;
  if (es)       return <ApiError message={es} onRetry={refetch} />;

  const summary = [
    { label: "Total Flags",     val: stats?.totalFlags ?? 0,                       cls: styles.kpiNeutral },
    { label: "Flag Rate",       val: `${(stats?.flagRate ?? 0).toFixed(1)}%`,      cls: styles.kpiNeutral },
    { label: "High Severity",   val: stats?.highSeverityFlags ?? 0,                cls: styles.kpiHigh    },
    { label: "Medium Severity", val: stats?.mediumSeverityFlags ?? 0,              cls: styles.kpiMed     },
    { label: "Low Severity",    val: stats?.lowSeverityFlags ?? 0,                 cls: styles.kpiLow     },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div className={styles.titleWrap}>
          <ShieldCheckIcon size={24} />
          <div>
            <h1 className={styles.pageTitle}>Behavioral Analytics</h1>
            <p className={styles.pageSubtitle}>Company-wide integrity monitoring and suspicious activity detection</p>
          </div>
        </div>
      </div>

      {/* Aggregate stats */}
      <div className={styles.kpiGrid}>
        {summary.map(s => (
          <div key={s.label} className={`${styles.kpiCard} ${s.cls}`}>
            <div className={styles.kpiVal}>{s.val}</div>
            <div className={styles.kpiLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Severity warning banner */}
      {(stats?.highSeverityFlags ?? 0) > 0 && (
        <div className={styles.warnBanner}>
          <AlertTriangleIcon size={20} />
          <div>
            <div className={styles.warnTitle}>{stats?.highSeverityFlags} high-severity flag{(stats?.highSeverityFlags ?? 0) !== 1 ? "s" : ""} need review</div>
            <div className={styles.warnSub}>Open the relevant campaigns below to investigate and resolve.</div>
          </div>
        </div>
      )}

      {/* Per-campaign drill-down */}
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>Campaigns</h2>
          <span className={styles.cardHint}>Open a campaign to view its detailed flag list</span>
        </div>
        {ec ? (
          <ApiError message={ec} />
        ) : campaigns.length === 0 ? (
          <p className={styles.emptyText}>No campaigns yet. Create one to start monitoring behavior.</p>
        ) : (
          <div className={styles.campaignList}>
            {campaigns.map(c => (
              <Link key={c.id} to={`/hr/campaigns/${c.id}/behavioral-flags`} className={styles.campaignItem}>
                <div className={styles.campaignLeft}>
                  <div className={styles.campaignIcon}><BriefcaseIcon size={18} /></div>
                  <div>
                    <div className={styles.campaignTitle}>{c.title}</div>
                    <div className={styles.campaignMeta}>{c.location} · {c.employmentType} · {c.workMode}</div>
                  </div>
                </div>
                <div className={styles.campaignRight}>
                  <span className={`${styles.statusBadge} ${c.status === "Published" ? styles.statusPublished : c.status === "Draft" ? styles.statusDraft : styles.statusClosed}`}>{c.status}</span>
                  <ArrowRightIcon size={16} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

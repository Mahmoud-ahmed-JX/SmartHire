import { useState } from "react";
import { Link } from "react-router-dom";
import { SearchIcon, BookmarkIcon, ClockIcon, MapPinIcon, BriefcaseIcon, XIcon, StarIcon } from "../../../components/Icons";
import { useApiData } from "../../../hooks/useApiData";
import { useData } from "../../../context/DataContext";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { ListSkeleton } from "../../../components/LoadingSkeleton";
import type { Job } from "../../../types";
import styles from "./JobsList.module.css";

const MODES  = ["Remote","Hybrid","Onsite"];
const TYPES  = ["FullTime","PartTime","Contract","Internship"];

interface RecommendedJob {
  id: string; title: string; companyName: string;
  employmentType: string; workMode: string; location?: string;
  salaryMin?: number; salaryMax?: number;
  applicationDeadline: string; numberOfPositions: number;
}

export default function JobsList() {
  const { data: jobsData, loading, error, refetch } = useApiData<{ items: Job[]; totalCount: number; pageNumber: number; pageSize: number }>(ENDPOINTS.JOBS.LIST);
  const { data: recommended = [], loading: lr } = useApiData<RecommendedJob[]>(ENDPOINTS.JOBS.RECOMMENDED);
  const jobs = jobsData?.items ?? [];
  const { savedJobIds, toggleSaveJob } = useData();
  const [tab, setTab] = useState<"all" | "recommended">("all");
  const [search,   setSearch]   = useState("");
  const [selModes, setSelModes] = useState<string[]>([]);
  const [selTypes, setSelTypes] = useState<string[]>([]);

  const toggleMode = (m: string) => setSelModes(p => p.includes(m) ? p.filter(x => x !== m) : [...p, m]);
  const toggleType = (t: string) => setSelTypes(p => p.includes(t) ? p.filter(x => x !== t) : [...p, t]);
  const clearAll = () => { setSearch(""); setSelModes([]); setSelTypes([]); };
  const hasFilters = !!(search || selModes.length || selTypes.length);

  const filtered = jobs.filter(j => {
    const q = search.toLowerCase();
    if (q && !j.title.toLowerCase().includes(q) && !j.companyName.toLowerCase().includes(q)) return false;
    if (selModes.length && !selModes.includes(j.workMode)) return false;
    if (selTypes.length && !selTypes.includes(j.employmentType)) return false;
    return true;
  });

  if (loading || lr) return <ListSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}><h1 className={styles.pageTitle}>Browse Jobs</h1><p className={styles.pageSubtitle}>Find opportunities that match your skills</p></div>

      <div className={styles.tabs}>
        <button onClick={() => setTab("all")} className={`${styles.tab} ${tab === "all" ? styles.tabActive : ""}`}>All Jobs</button>
        <button onClick={() => setTab("recommended")} className={`${styles.tab} ${tab === "recommended" ? styles.tabActive : ""}`}>
          <StarIcon size={14} /> Recommended {recommended.length > 0 && <span className={styles.tabBadge}>{recommended.length}</span>}
        </button>
      </div>

      {tab === "recommended" ? (
        <div className={styles.allJobsGrid}>
          <div>
            <div className={styles.listHeader}><h2 className={styles.allJobsTitle}>{recommended.length > 0 ? `${recommended.length} recommendation${recommended.length !== 1 ? "s" : ""} for you` : "No recommendations yet"}</h2></div>
            {recommended.length === 0 ? (
              <div className={styles.noResults}>
                <p className={styles.noResultsText}>Complete your profile to get personalized job recommendations.</p>
                <Link to="/candidate/profile" className={styles.noResultsBtn}>Update Profile</Link>
              </div>
            ) : (
              <div className={styles.jobsList}>
                {recommended.map(job => (
                  <div key={job.id} className={styles.jobCard}>
                    <div className={styles.jobCardTop}>
                      <div className={styles.jobCardLeft}>
                        <div className={styles.jobTitleRow}>
                          <Link to={`/candidate/jobs/${job.id}`} className={styles.jobTitle}>{job.title}</Link>
                          <span className={styles.recBadge}>Recommended</span>
                        </div>
                        <div className={styles.jobMeta}><BriefcaseIcon size={13} />{job.companyName}{job.location && <><span className={styles.dot}>·</span><MapPinIcon size={13} />{job.location}</>}</div>
                      </div>
                      <Link to={`/candidate/jobs/${job.id}`} className={styles.applyNowBtn}>Apply Now</Link>
                    </div>
                    <div className={styles.jobCardMid}>{job.employmentType} · {job.workMode} {job.salaryMin && job.salaryMax ? `· $${job.salaryMin}k–$${job.salaryMax}k` : ""}</div>
                    <div className={styles.jobCardBottom}>
                      <span className={styles.metaItem}><ClockIcon size={13} />Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}</span>
                      <button onClick={() => toggleSaveJob(job.id)} className={`${styles.saveBtn} ${savedJobIds.has(job.id) ? styles.saveBtnActive : ""}`}>
                        <BookmarkIcon size={15} /> {savedJobIds.has(job.id) ? "Saved" : "Save job"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div />
        </div>
      ) : (
        <>
          <div className={styles.searchCard}>
            <div className={styles.searchWrap}>
              <SearchIcon size={20} className={styles.searchIcon} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title, company, or skill..." className={styles.searchInput} />
              {search && <button onClick={() => setSearch("")} className={styles.clearSearch}><XIcon size={16} /></button>}
            </div>
            {hasFilters && <button onClick={clearAll} className={styles.clearAllBtn}>Clear filters</button>}
          </div>

          <div className={styles.allJobsGrid}>
            <div>
              <div className={styles.listHeader}><h2 className={styles.allJobsTitle}>{hasFilters ? `${filtered.length} result${filtered.length !== 1 ? "s" : ""}` : "All Jobs"}</h2></div>
              {filtered.length === 0
                ? <div className={styles.noResults}><p className={styles.noResultsText}>No jobs match your filters.</p><button onClick={clearAll} className={styles.noResultsBtn}>Clear filters</button></div>
                : <div className={styles.jobsList}>
                    {filtered.map(job => (
                      <div key={job.id} className={styles.jobCard}>
                        <div className={styles.jobCardTop}>
                          <div className={styles.jobCardLeft}>
                            <div className={styles.jobTitleRow}>
                              <Link to={`/candidate/jobs/${job.id}`} className={styles.jobTitle}>{job.title}</Link>
                              {job.requireAssessment && <span className={styles.assessBadge}>Assessment Required</span>}
                            </div>
                            <div className={styles.jobMeta}><BriefcaseIcon size={13} />{job.companyName}<span className={styles.dot}>·</span><MapPinIcon size={13} />{job.location}</div>
                            <div className={styles.tagRow}>{(job.requiredSkills ?? []).slice(0,4).map((s, i) => <span key={s.id ?? i} className={styles.tag}>{s.skillName}</span>)}</div>
                          </div>
                          <Link to={`/candidate/jobs/${job.id}`} className={styles.applyNowBtn}>Apply Now</Link>
                        </div>
                        <div className={styles.jobCardMid}>{job.employmentType} · {job.workMode} {job.salaryMin && job.salaryMax ? `· $${job.salaryMin}k–$${job.salaryMax}k` : ""}</div>
                        <div className={styles.jobCardBottom}>
                          <span className={styles.metaItem}><ClockIcon size={13} />Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}</span>
                          <button onClick={() => toggleSaveJob(job.id)} className={`${styles.saveBtn} ${savedJobIds.has(job.id) ? styles.saveBtnActive : ""}`}>
                            <BookmarkIcon size={15} /> {savedJobIds.has(job.id) ? "Saved" : "Save job"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
              }
            </div>

            <div className={styles.filtersSidebar}>
              <div className={styles.filtersCard}>
                <div className={styles.filtersHeader}><h2 className={styles.filtersTitle}>Filters</h2>{hasFilters && <button onClick={clearAll} className={styles.clearFiltersBtn}>Clear</button>}</div>
                <div className={styles.filterGroup}>
                  <label className={styles.filterLabel}>Work Mode</label>
                  <div className={styles.checkList}>{MODES.map(m => <label key={m} className={styles.checkItem}><input type="checkbox" checked={selModes.includes(m)} onChange={() => toggleMode(m)} className={styles.checkbox} /><span>{m}</span></label>)}</div>
                </div>
                <div className={styles.filterGroup}>
                  <label className={styles.filterLabel}>Employment Type</label>
                  <div className={styles.checkList}>{TYPES.map(t => <label key={t} className={styles.checkItem}><input type="checkbox" checked={selTypes.includes(t)} onChange={() => toggleType(t)} className={styles.checkbox} /><span>{t}</span></label>)}</div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

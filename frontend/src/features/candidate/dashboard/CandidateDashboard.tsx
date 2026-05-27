import { Link } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { BriefcaseIcon, TargetIcon, TrendingUpIcon, StarIcon, ArrowRightIcon, ClockIcon } from "../../../components/Icons";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import { ApiError } from "../../../components/ApiStates";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { useAuth } from "../../../context/AuthContext";
import styles from "./CandidateDashboard.module.css";

interface ReadinessDto { overallReadinessPercentage: number; technicalReadiness: number; softSkillsReadiness: number; }
interface Application { id: string; campaignId: string; campaignTitle: string; companyName: string; status: string; submittedAt: string; }
interface ProgressSnapshot { attemptId: string; recordedAt: string; overallScore: number; }
interface CandidateProfile { firstName: string; lastName: string; phone?: string; location?: string; professionalSummary?: string; skillLevel?: string; gitHubUrl?: string; portfolioUrl?: string; skills?: unknown[]; }
interface AvailableAssessment { id: string; name: string; description?: string; durationMinutes: number; difficulty: string; status: string; isReusable: boolean; createdAt: string; sections: unknown[]; }

function computeCompletion(p?: CandidateProfile): number {
  if (!p) return 0;
  const checks = [!!p.firstName, !!p.lastName, !!p.phone, !!p.location, !!p.professionalSummary, !!p.skillLevel, !!(p.gitHubUrl || p.portfolioUrl), (p.skills?.length ?? 0) > 0];
  return Math.round(checks.filter(Boolean).length / checks.length * 100);
}

export default function CandidateDashboard() {
  const { user } = useAuth();
  const { data: profile, loading: lp, error: ep, refetch: rp } = useApiData<CandidateProfile>(ENDPOINTS.CANDIDATE.PROFILE);
  const { data: appsData, loading: la } = useApiData<{ items: Application[]; totalCount: number }>(ENDPOINTS.CANDIDATE.APPLICATIONS);
  const applications = appsData?.items ?? [];
  const { data: readiness, loading: lr } = useApiData<ReadinessDto>(ENDPOINTS.CANDIDATE.READINESS_SCORE);
  const { data: history = [], loading: lh } = useApiData<ProgressSnapshot[]>(ENDPOINTS.CANDIDATE.PROGRESS_HISTORY);
  const { data: available = [], loading: lav } = useApiData<AvailableAssessment[]>(ENDPOINTS.CANDIDATE.AVAILABLE_ASSESSMENTS);

  const loading = lp || la || lr || lh || lav;
  if (loading) return <DashboardSkeleton />;
  if (ep)      return <ApiError message={ep} onRetry={rp} />;

  const firstName = profile?.firstName ?? user?.fullName?.split(" ")[0] ?? "there";
  const pendingAssessments = applications.filter(a => a.status === "AssessmentPending").length;
  const chartData = history.slice().reverse().map(h => ({
    date: new Date(h.recordedAt).toLocaleDateString("en", { month: "short", day: "numeric" }),
    score: h.overallScore,
  }));

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Welcome back, {firstName} 👋</h1>
          <p className={styles.pageSubtitle}>Here's an overview of your job search progress</p>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconBlue}`}><BriefcaseIcon size={20} /></div>
          <div><div className={styles.statNum}>{applications.length}</div><div className={styles.statLabel}>Applications</div></div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconGreen}`}><TargetIcon size={20} /></div>
          <div><div className={styles.statNum}>{readiness?.overallReadinessPercentage?.toFixed(0) ?? 0}%</div><div className={styles.statLabel}>Readiness Score</div></div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconAmber}`}><TrendingUpIcon size={20} /></div>
          <div><div className={styles.statNum}>{pendingAssessments}</div><div className={styles.statLabel}>Pending Assessments</div></div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconPurple}`}><StarIcon size={20} /></div>
          <div><div className={styles.statNum}>{computeCompletion(profile)}%</div><div className={styles.statLabel}>Profile Complete</div></div>
        </div>
      </div>

      <div className={styles.grid}>
        {chartData.length > 0 && (
          <div className={styles.card}>
            <div className={styles.cardHeader}><h2 className={styles.cardTitle}>Score Progress</h2></div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {available.length > 0 && (
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Pending Assessments</h2>
              <Link to="/candidate/applications" className={styles.viewAll}>View all <ArrowRightIcon size={14} /></Link>
            </div>
            <div className={styles.assessmentList}>
              {available.slice(0, 3).map(a => (
                <div key={a.id} className={styles.assessmentItem}>
                  <div>
                    <div className={styles.assessmentName}>{a.name}</div>
                    <div className={styles.assessmentCampaign}>{a.durationMinutes} min · {a.difficulty}</div>
                  </div>
                  <Link to={`/candidate/assessment/${a.id}`} className={styles.takeBtn}>Start</Link>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Recent Applications</h2>
            <Link to="/candidate/applications" className={styles.viewAll}>View all <ArrowRightIcon size={14} /></Link>
          </div>
          {applications.length === 0 ? (
            <div className={styles.emptyState}>
              <p>No applications yet.</p>
              <Link to="/candidate/jobs" className={styles.browseLink}>Browse Jobs</Link>
            </div>
          ) : (
            <div className={styles.appList}>
              {applications.slice(0, 5).map(app => (
                <div key={app.id} className={styles.appItem}>
                  <div>
                    <div className={styles.appTitle}>{app.campaignTitle}</div>
                    <div className={styles.appCompany}>{app.companyName}</div>
                  </div>
                  <span className={`${styles.statusBadge} ${styles[`status${app.status}`] ?? ""}`}>{app.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

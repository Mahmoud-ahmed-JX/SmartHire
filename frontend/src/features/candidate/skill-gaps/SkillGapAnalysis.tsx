import { useState } from "react";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import { ApiError } from "../../../components/ApiStates";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import type { SkillGap } from "../../../types";
import styles from "./SkillGapAnalysis.module.css";

const ChevDown = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>;
const ChevUp   = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m18 15-6-6-6 6"/></svg>;
const PRIORITY_CLS = {
  High:   { card: styles.gapHigh,   badge: styles.badgeHigh   },
  Medium: { card: styles.gapMedium, badge: styles.badgeMedium },
  Low:    { card: styles.gapLow,    badge: styles.badgeLow    },
};

export default function SkillGapAnalysis() {
  const { data: gaps = [], loading, error, refetch } = useApiData<SkillGap[]>(ENDPOINTS.CANDIDATE.SKILL_GAP_ANALYSIS);
  const [expanded, setExpanded] = useState<number | null>(null);

  if (loading) return <DashboardSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  if (gaps.length === 0) {
    return <div className={styles.page}><div className={styles.pageHeader}><h1 className={styles.pageTitle}>Skill Gap Analysis</h1></div><div style={{padding:64,textAlign:"center",color:"var(--zinc-500)"}}>Complete an assessment to see your skill gaps.</div></div>;
  }

  const radarData = gaps.map(g => ({ skill: g.skillName.split(" ")[0], current: g.currentScore, target: g.targetScore }));
  const barData   = gaps.map(g => ({ skill: g.skillName.split(" ").slice(0, 2).join(" "), Current: g.currentScore, Target: g.targetScore }));

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}><h1 className={styles.pageTitle}>Skill Gap Analysis</h1><p className={styles.pageSubtitle}>Identify and bridge the gaps between your current skills and role requirements</p></div>

      <div className={styles.topGrid}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Current vs. Target Skills</h2>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e4e4e7" /><PolarAngleAxis dataKey="skill" tick={{ fill: "#71717a", fontSize: 11 }} /><PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#71717a", fontSize: 10 }} />
              <Radar name="Current" dataKey="current" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
              <Radar name="Target"  dataKey="target"  stroke="#22c55e" fill="#22c55e" fillOpacity={0.1} />
              <Legend /><Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Summary</h2>
          <div className={styles.gapSummary}>
            <div className={styles.gapStat}><span className={styles.gapStatNum}>{gaps.filter(g => g.gapLevel === "High").length}</span><span className={styles.gapStatLabel}>High Priority</span></div>
            <div className={styles.gapStat}><span className={styles.gapStatNum}>{gaps.filter(g => g.gapLevel === "Medium").length}</span><span className={styles.gapStatLabel}>Medium Priority</span></div>
            <div className={styles.gapStat}><span className={styles.gapStatNum}>{gaps.filter(g => g.gapLevel === "Low").length}</span><span className={styles.gapStatLabel}>Low Priority</span></div>
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Skill Gap Overview</h2>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={barData}><CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" /><XAxis dataKey="skill" tick={{ fontSize: 11 }} /><YAxis domain={[0, 100]} tick={{ fontSize: 11 }} /><Tooltip /><Legend /><Bar dataKey="Current" fill="#3b82f6" radius={[4,4,0,0]} /><Bar dataKey="Target" fill="#22c55e" radius={[4,4,0,0]} /></BarChart>
        </ResponsiveContainer>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Detailed Gap Analysis</h2>
        <div className={styles.gapList}>
          {gaps.map((gap, i) => {
            const cls = PRIORITY_CLS[gap.gapLevel] ?? PRIORITY_CLS.Low;
            return (
              <div key={gap.skillName} className={`${styles.gapCard} ${cls.card}`}>
                <div className={styles.gapCardHeader} onClick={() => setExpanded(expanded === i ? null : i)}>
                  <div className={styles.gapCardLeft}>
                    <h3 className={styles.gapSkillName}>{gap.skillName}</h3>
                    <div className={styles.gapMeta}><span className={`${styles.gapBadge} ${cls.badge}`}>{gap.gapLevel} Priority</span><span className={styles.gapDiff}>Gap: {gap.targetScore - gap.currentScore}%</span></div>
                  </div>
                  <div className={styles.gapBarWrap}>
                    <div className={styles.gapBarTrack}><div className={styles.gapBarFill} style={{ width: `${gap.currentScore}%` }} /><div className={styles.gapBarTarget} style={{ left: `${gap.targetScore}%` }} /></div>
                    <div className={styles.gapBarLabels}><span>Current: {gap.currentScore}%</span><span>Target: {gap.targetScore}%</span></div>
                  </div>
                  <button className={styles.expandBtn}>{expanded === i ? <ChevUp /> : <ChevDown />}</button>
                </div>
                {expanded === i && <div className={styles.gapDetail}><p className={styles.gapDesc}>{gap.recommendationText}</p></div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

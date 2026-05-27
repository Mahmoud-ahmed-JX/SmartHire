import { useState } from "react";
import { BarChart3, Users, TrendingUp, Clock, Target, Award, Filter } from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend, FunnelChart, Funnel, LabelList, RadarChart,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts";

// ─── Data ─────────────────────────────────────────────────────────────────────
const monthlyTrend = [
  { month: "Jan", applications: 145, assessed: 112, qualified: 22, hired: 3 },
  { month: "Feb", applications: 162, assessed: 130, qualified: 28, hired: 5 },
  { month: "Mar", applications: 198, assessed: 157, qualified: 31, hired: 4 },
  { month: "Apr", applications: 224, assessed: 190, qualified: 38, hired: 7 },
  { month: "May", applications: 189, assessed: 155, qualified: 29, hired: 6 },
  { month: "Jun", applications: 245, assessed: 208, qualified: 42, hired: 8 },
];

const sourceData = [
  { name: "Direct Apply", value: 485, color: "#3b82f6" },
  { name: "LinkedIn", value: 312, color: "#8b5cf6" },
  { name: "Indeed", value: 245, color: "#06b6d4" },
  { name: "Referral", value: 145, color: "#10b981" },
  { name: "Other", value: 60, color: "#f59e0b" },
];

const funnelData = [
  { name: "Applied", value: 1247, fill: "#3b82f6" },
  { name: "Assessment Sent", value: 952, fill: "#6366f1" },
  { name: "Assessment Completed", value: 892, fill: "#8b5cf6" },
  { name: "Passed Threshold", value: 186, fill: "#22c55e" },
  { name: "Shortlisted", value: 67, fill: "#f59e0b" },
  { name: "Hired", value: 33, fill: "#ef4444" },
];

// Score distribution: how many candidates fall in each 10-point bracket
const scoreDistribution = [
  { range: "0–10%", count: 8 },
  { range: "11–20%", count: 14 },
  { range: "21–30%", count: 22 },
  { range: "31–40%", count: 35 },
  { range: "41–50%", count: 52 },
  { range: "51–60%", count: 78 },
  { range: "61–70%", count: 145 },
  { range: "71–80%", count: 198 },
  { range: "81–90%", count: 156 },
  { range: "91–100%", count: 89 },
];

// Section-level average scores
const sectionScores = [
  { section: "Technical Skills", avgScore: 74, passRate: 62, maxScore: 100 },
  { section: "Problem Solving", avgScore: 71, passRate: 58, maxScore: 100 },
  { section: "Soft Skills", avgScore: 68, passRate: 72, maxScore: 100 },
  { section: "Adaptive (Behavioral)", avgScore: 79, passRate: 81, maxScore: 100 },
];

// Campaign comparison
const campaignComparison = [
  { campaign: "Sr. Frontend Dev", qualified: 18, applications: 124, avgScore: 82, passRate: 14.5 },
  { campaign: "Product Manager", qualified: 12, applications: 89, avgScore: 78, passRate: 13.5 },
  { campaign: "UX Designer", qualified: 31, applications: 156, avgScore: 85, passRate: 19.9 },
  { campaign: "Data Analyst", qualified: 23, applications: 67, avgScore: 88, passRate: 34.3 },
  { campaign: "Backend Engineer", qualified: 15, applications: 98, avgScore: 77, passRate: 15.3 },
];

// Radar: assessment quality per category
const qualityRadar = [
  { metric: "Completion Rate", score: 94 },
  { metric: "Pass Rate", score: 61 },
  { metric: "Avg Score", score: 74 },
  { metric: "Integrity", score: 98 },
  { metric: "Time Efficiency", score: 82 },
  { metric: "Diversity Index", score: 71 },
];

const RADIAN = Math.PI / 180;
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize="11">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

// ─── Component ────────────────────────────────────────────────────────────────
export default function HRAnalytics() {
  const [activeTab, setActiveTab] = useState<"overview" | "sections" | "campaigns">("overview");
  const [timeFilter, setTimeFilter] = useState("6m");

  return (
    <div className="p-8 bg-zinc-50 min-h-screen">
      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl text-zinc-900">Hiring Analytics Dashboard</h1>
            <p className="text-zinc-600 mt-1">
              Campaign-level insights — pass rates, score distributions, completion trends, and performance by section
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 bg-white border border-zinc-200 rounded-lg p-1">
              {["1m", "3m", "6m", "1y"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeFilter(t)}
                  className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                    timeFilter === t ? "bg-blue-600 text-white" : "text-zinc-600 hover:bg-zinc-50"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <button className="flex items-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-sm">
              <Filter className="w-4 h-4" />
              Filter
            </button>
          </div>
        </div>
      </div>

      {/* ── KPI Cards ─────────────────────────────────────────── */}
      <div className="grid grid-cols-6 gap-4 mb-8">
        {[
          { icon: Users, color: "blue", bg: "bg-blue-100", val: "1,247", label: "Total Applicants", sub: "+18% vs last period", subColor: "text-green-600" },
          { icon: TrendingUp, color: "green", bg: "bg-green-100", val: "94.2%", label: "Completion Rate", sub: "+2.1% vs last period", subColor: "text-green-600" },
          { icon: Target, color: "indigo", bg: "bg-indigo-100", val: "14.9%", label: "Pass Rate", sub: "+12% vs last period", subColor: "text-green-600" },
          { icon: Award, color: "purple", bg: "bg-purple-100", val: "74.8%", label: "Avg Score", sub: "Qualified candidates", subColor: "text-zinc-500" },
          { icon: Clock, color: "amber", bg: "bg-amber-100", val: "12.4 days", label: "Time to Hire", sub: "Industry avg: 18.2", subColor: "text-green-600" },
          { icon: BarChart3, color: "red", bg: "bg-red-100", val: "1.9%", label: "Integrity Flags", sub: "24 flagged candidates", subColor: "text-zinc-500" },
        ].map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div key={i} className="bg-white p-5 rounded-xl border border-zinc-200">
              <div className={`w-9 h-9 ${kpi.bg} rounded-lg flex items-center justify-center mb-3`}>
                <Icon className={`w-4 h-4 text-${kpi.color}-600`} />
              </div>
              <div className="text-2xl text-zinc-900 mb-1">{kpi.val}</div>
              <div className="text-xs text-zinc-500 mb-1">{kpi.label}</div>
              <div className={`text-xs ${kpi.subColor}`}>{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      {/* ── Tabs ──────────────────────────────────────────────── */}
      <div className="flex items-center gap-1 bg-white border border-zinc-200 rounded-lg p-1 w-fit mb-6">
        {[
          { id: "overview", label: "Overview" },
          { id: "sections", label: "Section Performance" },
          { id: "campaigns", label: "Campaign Comparison" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-4 py-2 rounded-md text-sm transition-colors ${
              activeTab === tab.id ? "bg-blue-600 text-white" : "text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Overview Tab ──────────────────────────────────────── */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Hiring Funnel + Score Distribution */}
          <div className="grid grid-cols-2 gap-6">
            {/* Funnel */}
            <div className="bg-white p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-1">Hiring Funnel</h2>
              <p className="text-sm text-zinc-500 mb-4">Applied → Hired pipeline conversion</p>
              <div className="space-y-2">
                {funnelData.map((stage, i) => {
                  const pct = Math.round((stage.value / funnelData[0].value) * 100);
                  const dropRate = i > 0
                    ? Math.round(((funnelData[i - 1].value - stage.value) / funnelData[i - 1].value) * 100)
                    : 0;
                  return (
                    <div key={stage.name}>
                      {i > 0 && (
                        <div className="flex items-center gap-2 py-1 pl-4">
                          <div className="w-px h-3 bg-zinc-300" />
                          <span className="text-xs text-zinc-400">-{dropRate}% drop-off</span>
                        </div>
                      )}
                      <div className="flex items-center gap-3">
                        <div className="w-32 text-right text-xs text-zinc-600 flex-shrink-0">{stage.name}</div>
                        <div className="flex-1 relative h-8">
                          <div
                            className="h-full rounded-lg flex items-center justify-end px-3 transition-all"
                            style={{ width: `${pct}%`, backgroundColor: stage.fill + "33", border: `1.5px solid ${stage.fill}` }}
                          >
                            <span className="text-xs font-medium" style={{ color: stage.fill }}>
                              {stage.value.toLocaleString()}
                            </span>
                          </div>
                        </div>
                        <div className="w-10 text-xs text-zinc-500 flex-shrink-0">{pct}%</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Score Distribution */}
            <div className="bg-white p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-1">Score Distribution</h2>
              <p className="text-sm text-zinc-500 mb-4">How all assessed candidates are distributed by score range</p>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={scoreDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                  <XAxis dataKey="range" stroke="#71717a" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" height={50} />
                  <YAxis stroke="#71717a" tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Candidates" radius={[4, 4, 0, 0]}>
                    {scoreDistribution.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={
                          i < 3 ? "#ef4444" :
                          i < 5 ? "#f59e0b" :
                          i < 7 ? "#3b82f6" : "#22c55e"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Trend + Sources */}
          <div className="grid grid-cols-3 gap-6">
            <div className="col-span-2 bg-white p-6 rounded-xl border border-zinc-200">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg text-zinc-900">Application Trend</h2>
                  <p className="text-sm text-zinc-500">6-month pipeline overview</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={270}>
                <LineChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                  <XAxis dataKey="month" stroke="#71717a" />
                  <YAxis stroke="#71717a" />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="applications" stroke="#3b82f6" strokeWidth={2} name="Applied" dot={false} key="line-applications" id="line-applications" />
                  <Line type="monotone" dataKey="assessed" stroke="#8b5cf6" strokeWidth={2} name="Assessed" dot={false} key="line-assessed" id="line-assessed" />
                  <Line type="monotone" dataKey="qualified" stroke="#10b981" strokeWidth={2} name="Qualified" dot={{ r: 4 }} key="line-qualified" id="line-qualified" />
                  <Line type="monotone" dataKey="hired" stroke="#f59e0b" strokeWidth={2} name="Hired" dot={{ r: 4 }} key="line-hired" id="line-hired" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-4">Application Sources</h2>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={sourceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={78}
                    paddingAngle={2}
                    dataKey="value"
                    labelLine={false}
                    label={renderCustomLabel}
                    key="source-pie"
                    id="source-pie"
                  >
                    {sourceData.map((entry, i) => (
                      <Cell key={`source-cell-${i}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {sourceData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-zinc-600 text-xs">{item.name}</span>
                    </div>
                    <span className="text-zinc-900 text-xs">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Assessment Quality Radar */}
          <div className="grid grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-1">Assessment Quality Metrics</h2>
              <p className="text-sm text-zinc-500 mb-2">Overall health of your hiring campaigns</p>
              <ResponsiveContainer width="100%" height={240}>
                <RadarChart data={qualityRadar}>
                  <PolarGrid stroke="#e4e4e7" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: "#71717a", fontSize: 10 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#71717a", fontSize: 9 }} />
                  <Radar dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} name="Score" />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="col-span-2 bg-white p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-4">Assessment Metrics Summary</h2>
              <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                {[
                  { label: "Avg Completion Rate", value: "94.2%", status: "good" },
                  { label: "Avg Assessment Score", value: "74.8%", status: "good" },
                  { label: "Avg Time Spent", value: "41.5 min", status: "neutral" },
                  { label: "Avg Technical Score", value: "74%", status: "good" },
                  { label: "Avg Soft Skills Score", value: "68%", status: "neutral" },
                  { label: "Integrity Flag Rate", value: "1.9%", status: "good" },
                  { label: "Threshold Pass Rate", value: "14.9%", status: "neutral" },
                  { label: "Assessment Drop-off Rate", value: "6.3%", status: "good" },
                ].map((m) => (
                  <div key={m.label} className="flex items-center justify-between py-2.5 border-b border-zinc-100 last:border-0">
                    <span className="text-sm text-zinc-600">{m.label}</span>
                    <span className={`text-sm ${
                      m.status === "good" ? "text-zinc-900" : "text-zinc-700"
                    }`}>{m.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Section Performance Tab ────────────────────────────── */}
      {activeTab === "sections" && (
        <div className="space-y-6">
          <div className="grid grid-cols-4 gap-4">
            {sectionScores.map((s) => (
              <div key={s.section} className="bg-white p-5 rounded-xl border border-zinc-200">
                <h3 className="text-sm text-zinc-500 mb-1">{s.section}</h3>
                <div className="text-3xl text-zinc-900 mb-1">{s.avgScore}%</div>
                <div className="text-xs text-zinc-500 mb-3">Average score</div>
                <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden mb-2">
                  <div
                    className={`h-full rounded-full ${
                      s.avgScore >= 80 ? "bg-green-500" :
                      s.avgScore >= 65 ? "bg-blue-500" : "bg-amber-500"
                    }`}
                    style={{ width: `${s.avgScore}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-500">Pass rate</span>
                  <span className={s.passRate >= 70 ? "text-green-600" : "text-amber-600"}>{s.passRate}%</span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Section Score Distribution — All Campaigns</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={sectionScores}
                margin={{ left: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="section" stroke="#71717a" tick={{ fontSize: 12 }} />
                <YAxis stroke="#71717a" domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="avgScore" fill="#3b82f6" name="Avg Score" radius={[6, 6, 0, 0]} />
                <Bar dataKey="passRate" fill="#22c55e" name="Pass Rate %" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl border border-zinc-200">
              <h3 className="text-lg text-zinc-900 mb-4">Hardest Section: Technical Skills</h3>
              <div className="space-y-3 text-sm text-zinc-600">
                <div className="p-4 bg-zinc-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span>React & Components</span><span className="text-zinc-900">72%</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-200 rounded overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: "72%" }} />
                  </div>
                </div>
                <div className="p-4 bg-zinc-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span>TypeScript</span><span className="text-zinc-900">78%</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-200 rounded overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: "78%" }} />
                  </div>
                </div>
                <div className="p-4 bg-zinc-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span>System Design</span><span className="text-zinc-900">61%</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-200 rounded overflow-hidden">
                    <div className="h-full bg-amber-500" style={{ width: "61%" }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-zinc-200">
              <h3 className="text-lg text-zinc-900 mb-4">Best Section: Behavioral / Adaptive</h3>
              <div className="text-sm text-zinc-500 mb-4">
                Candidates consistently score highest on adaptive behavioral questions,
                suggesting strong emotional intelligence and self-awareness in the candidate pool.
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-center">
                  <div className="text-2xl text-green-700 mb-1">79%</div>
                  <div className="text-xs text-green-600">Average Score</div>
                </div>
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-center">
                  <div className="text-2xl text-green-700 mb-1">81%</div>
                  <div className="text-xs text-green-600">Pass Rate</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Campaign Comparison Tab ────────────────────────────── */}
      {activeTab === "campaigns" && (
        <div className="space-y-6">
          {/* Campaign bar chart */}
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Campaign Performance Comparison</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={campaignComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="campaign" stroke="#71717a" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left" stroke="#71717a" />
                <YAxis yAxisId="right" orientation="right" stroke="#71717a" domain={[0, 100]} unit="%" />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="applications" fill="#cbd5e1" name="Applicants" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="left" dataKey="qualified" fill="#3b82f6" name="Qualified" radius={[4, 4, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="avgScore" stroke="#22c55e" strokeWidth={2} name="Avg Score %" dot={{ r: 5 }} key="line-avg-score" id="line-avg-score" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Campaign table */}
          <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
            <div className="p-5 border-b border-zinc-200">
              <h2 className="text-lg text-zinc-900">Detailed Campaign Stats</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-zinc-500 border-b border-zinc-200 bg-zinc-50">
                    <th className="text-left py-3 px-5 font-medium">Campaign</th>
                    <th className="text-center py-3 px-4 font-medium">Applicants</th>
                    <th className="text-center py-3 px-4 font-medium">Qualified</th>
                    <th className="text-center py-3 px-4 font-medium">Pass Rate</th>
                    <th className="text-center py-3 px-4 font-medium">Avg Score</th>
                    <th className="text-left py-3 px-4 font-medium">Score Distribution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {campaignComparison.map((c) => (
                    <tr key={c.campaign} className="hover:bg-zinc-50 transition-colors">
                      <td className="py-4 px-5 text-zinc-900">{c.campaign}</td>
                      <td className="py-4 px-4 text-center text-zinc-700">{c.applications}</td>
                      <td className="py-4 px-4 text-center text-zinc-700">{c.qualified}</td>
                      <td className="py-4 px-4 text-center">
                        <span className={`px-2 py-1 rounded text-xs ${
                          c.passRate >= 20 ? "bg-green-50 text-green-700" :
                          c.passRate >= 13 ? "bg-blue-50 text-blue-700" :
                          "bg-amber-50 text-amber-700"
                        }`}>
                          {c.passRate}%
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={c.avgScore >= 85 ? "text-green-600" : "text-zinc-700"}>
                          {c.avgScore}%
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-zinc-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-500 rounded-full"
                              style={{ width: `${c.avgScore}%` }}
                            />
                          </div>
                          <span className="text-xs text-zinc-400 w-8">{c.avgScore}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Top performers per campaign */}
          <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl">
            <h3 className="text-base text-blue-900 mb-3">Key Insight</h3>
            <p className="text-sm text-blue-800">
              The <span className="font-medium">Data Analyst</span> campaign has the highest pass rate (34.3%) and
              average score (88%), suggesting either a strong candidate pool or well-calibrated assessment thresholds.
              The <span className="font-medium">Product Manager</span> campaign has the lowest pass rate — consider
              reviewing threshold settings or broadening the candidate sourcing strategy.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

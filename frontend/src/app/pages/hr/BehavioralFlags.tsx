import { useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle, Search, Filter, Eye, Clock, MousePointerClick,
  ShieldAlert, BarChart3, TrendingDown, ChevronDown, ChevronUp, CheckCircle2
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ScatterChart, Scatter, Cell, ReferenceLine, Legend
} from "recharts";

// ─── Data ─────────────────────────────────────────────────────────────────────
const flaggedCandidates = [
  {
    id: 1,
    name: "John Martinez",
    initials: "JM",
    campaign: "Senior Frontend Developer",
    appliedDate: "2026-04-05",
    overallScore: 76,
    integrityScore: 32,
    timeSpent: 38,
    tabSwitches: 15,
    focusLoss: 8,
    answerChanges: 42,
    suspiciousTimings: 3,
    flags: [
      { type: "tab-switches", severity: "high", value: 15, threshold: 5 },
      { type: "answer-changes", severity: "medium", value: 42, threshold: 30 },
    ],
    timePerQuestion: [2.1, 0.3, 0.4, 1.8, 0.2, 3.2, 0.3, 1.5, 0.4, 2.2, 0.2, 1.9],
  },
  {
    id: 2,
    name: "Lisa Anderson",
    initials: "LA",
    campaign: "Product Manager",
    appliedDate: "2026-04-04",
    overallScore: 82,
    integrityScore: 51,
    timeSpent: 44,
    tabSwitches: 8,
    focusLoss: 12,
    answerChanges: 18,
    suspiciousTimings: 1,
    flags: [
      { type: "tab-switches", severity: "medium", value: 8, threshold: 5 },
      { type: "focus-loss", severity: "high", value: 12, threshold: 3 },
    ],
    timePerQuestion: [3.1, 2.8, 3.4, 1.2, 2.9, 3.1, 2.5, 2.8, 3.0, 2.2, 2.9, 3.1],
  },
  {
    id: 3,
    name: "Kevin Brown",
    initials: "KB",
    campaign: "Data Analyst",
    appliedDate: "2026-04-03",
    overallScore: 88,
    integrityScore: 58,
    timeSpent: 12,
    tabSwitches: 2,
    focusLoss: 0,
    answerChanges: 5,
    suspiciousTimings: 6,
    flags: [
      { type: "suspicious-timing", severity: "medium", value: "Answered 10 questions in 2 min" },
    ],
    timePerQuestion: [0.2, 0.3, 0.1, 0.2, 0.3, 0.2, 0.1, 0.2, 0.3, 0.1, 0.2, 0.3],
  },
  {
    id: 4,
    name: "Maria Garcia",
    initials: "MG",
    campaign: "UX Designer",
    appliedDate: "2026-04-02",
    overallScore: 71,
    integrityScore: 18,
    timeSpent: 41,
    tabSwitches: 22,
    focusLoss: 5,
    answerChanges: 28,
    suspiciousTimings: 2,
    flags: [
      { type: "tab-switches", severity: "high", value: 22, threshold: 5 },
      { type: "copy-paste", severity: "high", value: "Detected in 3 responses" },
    ],
    timePerQuestion: [1.2, 0.1, 1.5, 0.2, 1.8, 0.1, 1.3, 0.2, 1.6, 0.1, 1.4, 0.2],
  },
];

// ─── Summary analytics across all flagged candidates ──────────────────────────
const flagTypeBreakdown = [
  { type: "Tab Switching", count: 10, color: "#ef4444" },
  { type: "Focus Loss", count: 7, color: "#f97316" },
  { type: "Suspicious Timing", count: 4, color: "#f59e0b" },
  { type: "Answer Changes", count: 2, color: "#8b5cf6" },
  { type: "Copy-Paste", count: 1, color: "#ec4899" },
];

const integrityScoreDistribution = [
  { range: "0–20", count: 2, label: "Critical" },
  { range: "21–40", count: 5, label: "High Risk" },
  { range: "41–60", count: 8, label: "Moderate" },
  { range: "61–80", count: 6, label: "Low Risk" },
  { range: "81–100", count: 3, label: "Clean" },
];

const flagColorMap = {
  "tab-switches": { label: "Tab Switching", color: "red" },
  "answer-changes": { label: "High Answer Revision", color: "amber" },
  "focus-loss": { label: "Frequent Focus Loss", color: "orange" },
  "suspicious-timing": { label: "Suspicious Timing", color: "amber" },
  "copy-paste": { label: "Copy-Paste Detected", color: "red" },
};

// ─── Component ────────────────────────────────────────────────────────────────
export default function BehavioralFlags() {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<"all" | "high" | "medium">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeView, setActiveView] = useState<"list" | "analytics">("list");

  const filtered = flaggedCandidates.filter((c) => {
    const matchSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.campaign.toLowerCase().includes(searchQuery.toLowerCase());
    const matchSeverity =
      filterSeverity === "all" ||
      c.flags.some((f) => f.severity === filterSeverity);
    return matchSearch && matchSeverity;
  });

  const getIntegrityColor = (score: number) =>
    score < 30 ? "text-red-600 bg-red-50" :
    score < 60 ? "text-amber-600 bg-amber-50" :
    "text-green-600 bg-green-50";

  const getBarColor = (severity: string) =>
    severity === "high" ? "#ef4444" : "#f59e0b";

  return (
    <div className="p-8 bg-zinc-50 min-h-screen">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl text-zinc-900">Behavioral Analytics</h1>
            <p className="text-zinc-600 mt-1">
              Deep behavioral intelligence — time patterns, integrity scores, and anomaly detection
            </p>
          </div>
          <div className="flex items-center gap-2 p-1 bg-white border border-zinc-200 rounded-lg">
            <button
              onClick={() => setActiveView("list")}
              className={`px-4 py-2 rounded-md text-sm transition-colors ${
                activeView === "list" ? "bg-blue-600 text-white" : "text-zinc-600 hover:bg-zinc-50"
              }`}
            >
              Flagged List
            </button>
            <button
              onClick={() => setActiveView("analytics")}
              className={`px-4 py-2 rounded-md text-sm transition-colors ${
                activeView === "analytics" ? "bg-blue-600 text-white" : "text-zinc-600 hover:bg-zinc-50"
              }`}
            >
              Analytics Overview
            </button>
          </div>
        </div>
      </div>

      {/* ── Summary Cards ─────────────────────────────────────── */}
      <div className="grid grid-cols-5 gap-4 mb-8">
        <div className="bg-white p-5 rounded-xl border border-zinc-200">
          <div className="w-9 h-9 bg-red-100 rounded-lg flex items-center justify-center mb-3">
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">24</div>
          <div className="text-sm text-zinc-600">Total Flags</div>
          <div className="text-xs text-zinc-500 mt-1">1.9% of applicants</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-zinc-200">
          <div className="w-9 h-9 bg-red-100 rounded-lg flex items-center justify-center mb-3">
            <ShieldAlert className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">12</div>
          <div className="text-sm text-zinc-600">High Severity</div>
          <div className="text-xs text-red-500 mt-1">Requires review</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-zinc-200">
          <div className="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center mb-3">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">12</div>
          <div className="text-sm text-zinc-600">Medium Severity</div>
          <div className="text-xs text-amber-500 mt-1">Monitor closely</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-zinc-200">
          <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
            <Eye className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">8</div>
          <div className="text-sm text-zinc-600">Under Review</div>
          <div className="text-xs text-zinc-500 mt-1">Being investigated</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-zinc-200">
          <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center mb-3">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">4</div>
          <div className="text-sm text-zinc-600">Resolved</div>
          <div className="text-xs text-green-500 mt-1">This campaign</div>
        </div>
      </div>

      {/* ── Analytics View ────────────────────────────────────── */}
      {activeView === "analytics" && (
        <div className="space-y-6 mb-8">
          <div className="grid grid-cols-2 gap-6">
            {/* Flag type breakdown */}
            <div className="bg-white p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-1">Flag Types Breakdown</h2>
              <p className="text-sm text-zinc-500 mb-4">Distribution of behavioral anomaly types</p>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={flagTypeBreakdown} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                  <XAxis type="number" stroke="#71717a" />
                  <YAxis dataKey="type" type="category" stroke="#71717a" tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                    {flagTypeBreakdown.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Integrity score distribution */}
            <div className="bg-white p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-1">Integrity Score Distribution</h2>
              <p className="text-sm text-zinc-500 mb-4">How flagged candidates score on integrity</p>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={integrityScoreDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                  <XAxis dataKey="range" stroke="#71717a" />
                  <YAxis stroke="#71717a" />
                  <Tooltip formatter={(v, n, p) => [v, `${p.payload.label}`]} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {integrityScoreDistribution.map((entry, i) => (
                      <Cell key={i} fill={
                        i === 0 ? "#ef4444" :
                        i === 1 ? "#f97316" :
                        i === 2 ? "#f59e0b" :
                        i === 3 ? "#22c55e" : "#10b981"
                      } />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Behavioral stats overview table */}
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Flagged Candidate Behavior Summary</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-zinc-500 border-b border-zinc-200">
                    <th className="text-left pb-3 font-medium">Candidate</th>
                    <th className="text-center pb-3 font-medium">Integrity Score</th>
                    <th className="text-center pb-3 font-medium">Tab Switches</th>
                    <th className="text-center pb-3 font-medium">Focus Loss Events</th>
                    <th className="text-center pb-3 font-medium">Answer Changes</th>
                    <th className="text-center pb-3 font-medium">Time Spent</th>
                    <th className="text-center pb-3 font-medium">Flags</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {flaggedCandidates.map((c) => (
                    <tr key={c.id} className="hover:bg-zinc-50">
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-zinc-200 rounded-full flex items-center justify-center text-xs text-zinc-700">{c.initials}</div>
                          <div>
                            <div className="text-zinc-900">{c.name}</div>
                            <div className="text-xs text-zinc-500">{c.campaign}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-center">
                        <span className={`px-2 py-1 rounded text-xs ${getIntegrityColor(c.integrityScore)}`}>
                          {c.integrityScore}/100
                        </span>
                      </td>
                      <td className={`py-3 text-center ${c.tabSwitches > 5 ? "text-red-600" : "text-zinc-700"}`}>
                        {c.tabSwitches}
                      </td>
                      <td className={`py-3 text-center ${c.focusLoss > 3 ? "text-red-600" : "text-zinc-700"}`}>
                        {c.focusLoss}
                      </td>
                      <td className={`py-3 text-center ${c.answerChanges > 30 ? "text-amber-600" : "text-zinc-700"}`}>
                        {c.answerChanges}
                      </td>
                      <td className="py-3 text-center text-zinc-700">{c.timeSpent} min</td>
                      <td className="py-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          c.flags.some((f) => f.severity === "high") ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"
                        }`}>
                          {c.flags.length} flag{c.flags.length > 1 ? "s" : ""}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── List View ─────────────────────────────────────────── */}
      {activeView === "list" && (
        <div className="bg-white rounded-xl border border-zinc-200">
          {/* Search & Filter */}
          <div className="p-4 border-b border-zinc-200 flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="text"
                placeholder="Search flagged candidates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFilterSeverity("all")}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${filterSeverity === "all" ? "bg-red-50 text-red-600" : "text-zinc-600 hover:bg-zinc-50"}`}
              >
                All ({flaggedCandidates.length})
              </button>
              <button
                onClick={() => setFilterSeverity("high")}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${filterSeverity === "high" ? "bg-red-50 text-red-600" : "text-zinc-600 hover:bg-zinc-50"}`}
              >
                High (12)
              </button>
              <button
                onClick={() => setFilterSeverity("medium")}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${filterSeverity === "medium" ? "bg-amber-50 text-amber-600" : "text-zinc-600 hover:bg-zinc-50"}`}
              >
                Medium (12)
              </button>
            </div>
          </div>

          {/* Candidate Cards */}
          <div className="divide-y divide-zinc-100">
            {filtered.map((candidate) => {
              const isExpanded = expandedId === candidate.id;
              const timePerQ = candidate.timePerQuestion.map((t, i) => ({
                q: `Q${i + 1}`,
                time: t,
              }));

              return (
                <div key={candidate.id}>
                  {/* Card Header */}
                  <div
                    className="p-6 hover:bg-zinc-50 transition-colors cursor-pointer"
                    onClick={() => setExpandedId(isExpanded ? null : candidate.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="w-12 h-12 bg-zinc-200 rounded-full flex items-center justify-center text-sm text-zinc-700 flex-shrink-0">
                          {candidate.initials}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="text-base text-zinc-900">{candidate.name}</h3>
                            <span className={`px-2 py-0.5 text-xs rounded-full ${
                              candidate.flags.some((f) => f.severity === "high")
                                ? "bg-red-50 text-red-700"
                                : "bg-amber-50 text-amber-700"
                            }`}>
                              {candidate.flags.length} flag{candidate.flags.length > 1 ? "s" : ""}
                            </span>
                            <span className={`px-2 py-0.5 text-xs rounded ${getIntegrityColor(candidate.integrityScore)}`}>
                              Integrity: {candidate.integrityScore}/100
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-zinc-500">
                            <span>{candidate.campaign}</span>
                            <span>•</span>
                            <span>Applied {candidate.appliedDate}</span>
                            <span>•</span>
                            <span>Score: {candidate.overallScore}%</span>
                          </div>

                          {/* Quick metrics row */}
                          <div className="flex items-center gap-6 mt-3">
                            <div className="flex items-center gap-1.5 text-sm">
                              <MousePointerClick className={`w-4 h-4 ${candidate.tabSwitches > 5 ? "text-red-500" : "text-zinc-400"}`} />
                              <span className={candidate.tabSwitches > 5 ? "text-red-600" : "text-zinc-600"}>
                                {candidate.tabSwitches} tab switches
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-sm">
                              <TrendingDown className={`w-4 h-4 ${candidate.focusLoss > 3 ? "text-red-500" : "text-zinc-400"}`} />
                              <span className={candidate.focusLoss > 3 ? "text-red-600" : "text-zinc-600"}>
                                {candidate.focusLoss} focus events
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-sm">
                              <Clock className="w-4 h-4 text-zinc-400" />
                              <span className="text-zinc-600">{candidate.timeSpent} min</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-sm">
                              <BarChart3 className="w-4 h-4 text-zinc-400" />
                              <span className="text-zinc-600">{candidate.answerChanges} changes</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 ml-4">
                        <Link
                          to={`/hr/campaigns/1/applicants/${candidate.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          Full Profile
                        </Link>
                        <div className="text-zinc-400">
                          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </div>
                      </div>
                    </div>

                    {/* Flag badges */}
                    <div className="flex items-center gap-2 mt-4 ml-16">
                      {candidate.flags.map((flag, index) => {
                        const info = flagColorMap[flag.type as keyof typeof flagColorMap];
                        return (
                          <div
                            key={index}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs ${
                              flag.severity === "high"
                                ? "bg-red-50 border-red-200 text-red-700"
                                : "bg-amber-50 border-amber-200 text-amber-700"
                            }`}
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>{info?.label}</span>
                            <span className={`px-1.5 py-0.5 rounded text-xs ${
                              flag.severity === "high" ? "bg-red-100" : "bg-amber-100"
                            }`}>
                              {flag.severity}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Expanded Detail: Time per Question Chart */}
                  {isExpanded && (
                    <div className="px-6 pb-6 bg-zinc-50 border-t border-zinc-100">
                      <div className="mt-4 grid grid-cols-2 gap-6">
                        {/* Time per question chart */}
                        <div className="bg-white p-5 rounded-xl border border-zinc-200">
                          <h4 className="text-sm text-zinc-900 mb-1">Time per Question (minutes)</h4>
                          <p className="text-xs text-zinc-500 mb-4">
                            Very short times may indicate pre-prepared answers
                          </p>
                          <ResponsiveContainer width="100%" height={180}>
                            <BarChart data={timePerQ}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                              <XAxis dataKey="q" stroke="#71717a" tick={{ fontSize: 10 }} />
                              <YAxis stroke="#71717a" tick={{ fontSize: 10 }} />
                              <Tooltip formatter={(v) => [`${v} min`]} />
                              <ReferenceLine y={0.5} stroke="#ef4444" strokeDasharray="3 3" label={{ value: "Threshold", fill: "#ef4444", fontSize: 9 }} />
                              <Bar dataKey="time" radius={[4, 4, 0, 0]}>
                                {timePerQ.map((entry, i) => (
                                  <Cell key={i} fill={entry.time < 0.5 ? "#ef4444" : "#3b82f6"} />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>

                        {/* Behavioral summary */}
                        <div className="bg-white p-5 rounded-xl border border-zinc-200">
                          <h4 className="text-sm text-zinc-900 mb-4">Behavioral Summary</h4>
                          <div className="space-y-3">
                            {[
                              { label: "Tab Switches", value: candidate.tabSwitches, threshold: 5, unit: "times" },
                              { label: "Focus Loss Events", value: candidate.focusLoss, threshold: 3, unit: "events" },
                              { label: "Answer Changes", value: candidate.answerChanges, threshold: 30, unit: "total" },
                              { label: "Suspicious Timings", value: candidate.suspiciousTimings, threshold: 2, unit: "questions" },
                            ].map((m) => {
                              const exceeded = m.value > m.threshold;
                              return (
                                <div key={m.label} className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0">
                                  <div>
                                    <div className="text-sm text-zinc-700">{m.label}</div>
                                    <div className="text-xs text-zinc-500">Threshold: {m.threshold} {m.unit}</div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className={`text-base ${exceeded ? "text-red-600" : "text-zinc-700"}`}>
                                      {m.value}
                                    </span>
                                    {exceeded ? (
                                      <AlertTriangle className="w-4 h-4 text-red-500" />
                                    ) : (
                                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          <div className="mt-4 pt-4 border-t border-zinc-200 flex items-center justify-between">
                            <div className="text-sm text-zinc-600">
                              Integrity Score
                            </div>
                            <div className={`px-3 py-1 rounded text-sm ${getIntegrityColor(candidate.integrityScore)}`}>
                              {candidate.integrityScore} / 100
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-3 mt-4">
                        <button className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors">
                          Disqualify
                        </button>
                        <button className="px-4 py-2 border border-zinc-300 text-zinc-700 text-sm rounded-lg hover:bg-zinc-50 transition-colors">
                          Mark for Review
                        </button>
                        <button className="px-4 py-2 border border-green-300 text-green-700 text-sm rounded-lg hover:bg-green-50 transition-colors">
                          Clear Flag
                        </button>
                        <button className="px-4 py-2 border border-zinc-300 text-zinc-700 text-sm rounded-lg hover:bg-zinc-50 transition-colors ml-auto">
                          Add Note
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-zinc-200 flex items-center justify-between">
            <div className="text-sm text-zinc-600">Showing {filtered.length} of 24 flagged candidates</div>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1.5 border border-zinc-300 rounded-lg hover:bg-zinc-50 text-sm">Previous</button>
              <button className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-sm">1</button>
              <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-sm">2</button>
              <button className="px-3 py-1.5 border border-zinc-300 rounded-lg hover:bg-zinc-50 text-sm">Next</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

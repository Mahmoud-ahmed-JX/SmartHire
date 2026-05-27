import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Target, TrendingUp, AlertCircle, CheckCircle2, ArrowRight,
  BookOpen, ChevronDown, ChevronUp, Calendar, Clock
} from "lucide-react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";

// ─── Data ─────────────────────────────────────────────────────────────────────
const radarData = [
  { skill: "React", current: 92, target: 88, projected: 92 },
  { skill: "TypeScript", current: 88, target: 82, projected: 90 },
  { skill: "Testing / TDD", current: 72, target: 85, projected: 82 },
  { skill: "Communication", current: 78, target: 90, projected: 85 },
  { skill: "State Mgmt", current: 80, target: 90, projected: 88 },
  { skill: "Performance", current: 75, target: 85, projected: 83 },
  { skill: "GraphQL", current: 65, target: 80, projected: 75 },
];

const skillGaps = [
  {
    id: 1,
    skill: "Communication Skills",
    current: 78,
    target: 90,
    gap: 12,
    priority: "high" as const,
    description: "Technical communication and presentation skills for interviews and team collaboration.",
    resources: 3,
    studyHours: 8,
    topics: ["Technical storytelling", "Whiteboard explanation", "Async writing"],
  },
  {
    id: 2,
    skill: "State Management Patterns",
    current: 80,
    target: 90,
    gap: 10,
    priority: "high" as const,
    description: "Advanced Redux, Zustand, and Context API patterns for large-scale applications.",
    resources: 5,
    studyHours: 12,
    topics: ["Redux Toolkit", "Zustand patterns", "Context + useReducer"],
  },
  {
    id: 3,
    skill: "Testing & TDD",
    current: 72,
    target: 85,
    gap: 13,
    priority: "medium" as const,
    description: "Unit testing, integration testing, and test-driven development practices.",
    resources: 4,
    studyHours: 10,
    topics: ["Jest + RTL", "Mocking strategies", "TDD workflow"],
  },
  {
    id: 4,
    skill: "Performance Optimization",
    current: 75,
    target: 85,
    gap: 10,
    priority: "medium" as const,
    description: "Code splitting, lazy loading, memoization, and Core Web Vitals optimization.",
    resources: 6,
    studyHours: 8,
    topics: ["React.memo", "Code splitting", "Web Vitals"],
  },
  {
    id: 5,
    skill: "GraphQL",
    current: 65,
    target: 80,
    gap: 15,
    priority: "low" as const,
    description: "Queries, mutations, subscriptions, and Apollo Client integration.",
    resources: 7,
    studyHours: 14,
    topics: ["Schema design", "Apollo Client", "Subscriptions"],
  },
];

const strengths = [
  { skill: "React & Components", score: 92, description: "Excellent component design and architecture" },
  { skill: "TypeScript", score: 88, description: "Strong type safety and advanced patterns" },
  { skill: "Problem Solving", score: 90, description: "Great analytical and debugging skills" },
];

const weeklyPlan = [
  { week: "Week 1", focus: "Communication Skills", hours: 4, tasks: ["Watch 2 talks", "Do 1 mock explanation", "Read article"] },
  { week: "Week 2", focus: "Communication Skills", hours: 4, tasks: ["Practice whiteboard session", "Write 1 tech blog", "Peer feedback"] },
  { week: "Week 3", focus: "State Management", hours: 6, tasks: ["Redux Toolkit tutorial", "Build sample app", "Code review"] },
  { week: "Week 4", focus: "State Management", hours: 6, tasks: ["Zustand patterns", "Context refactor exercise", "Quiz"] },
  { week: "Week 5", focus: "Testing & TDD", hours: 5, tasks: ["Jest + RTL crash course", "Test existing project", "Coverage report"] },
  { week: "Week 6", focus: "Performance", hours: 4, tasks: ["Lighthouse audit", "Implement lazy loading", "Memoization exercise"] },
];

const gapBarData = skillGaps.map((g) => ({
  skill: g.skill.split(" ").slice(0, 2).join(" "),
  Current: g.current,
  Target: g.target,
  Gap: g.gap,
}));

// ─── Component ────────────────────────────────────────────────────────────────
export default function SkillGapAnalysis() {
  const [expandedGap, setExpandedGap] = useState<number | null>(1);
  const [activeTab, setActiveTab] = useState<"gaps" | "plan">("gaps");

  const priorityColor = (p: "high" | "medium" | "low") =>
    p === "high" ? { border: "border-red-200 bg-red-50", badge: "bg-red-100 text-red-700", bar: "bg-red-500" }
    : p === "medium" ? { border: "border-amber-200 bg-amber-50", badge: "bg-amber-100 text-amber-700", bar: "bg-amber-500" }
    : { border: "border-blue-200 bg-blue-50", badge: "bg-blue-100 text-blue-700", bar: "bg-blue-500" };

  return (
    <div className="p-8 bg-zinc-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-2xl text-zinc-900">Skill Gap Analysis</h1>
        <p className="text-zinc-600 mt-1">
          Identify gaps between your current skills and your target role requirements, then close them with a smart study plan.
        </p>
      </div>

      {/* ── Summary Cards ─────────────────────────────────────── */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center mb-4">
            <AlertCircle className="w-5 h-5 text-red-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">5</div>
          <div className="text-sm text-zinc-600">Skill Gaps Identified</div>
          <div className="text-xs text-zinc-500 mt-1">Compared to Sr. Frontend role</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
            <Target className="w-5 h-5 text-orange-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">2</div>
          <div className="text-sm text-zinc-600">High Priority Gaps</div>
          <div className="text-xs text-red-500 mt-1">Address these first</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-4">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">3</div>
          <div className="text-sm text-zinc-600">Strength Areas</div>
          <div className="text-xs text-green-600 mt-1">Above role requirement</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
            <Clock className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-3xl text-zinc-900 mb-1">52h</div>
          <div className="text-sm text-zinc-600">Est. Study Time</div>
          <div className="text-xs text-zinc-500 mt-1">To close all gaps</div>
        </div>
      </div>

      {/* ── Charts Row ────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        {/* Radar: Current vs Target vs Projected */}
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <h2 className="text-lg text-zinc-900 mb-1">Skill Profile vs Role Requirements</h2>
          <p className="text-sm text-zinc-500 mb-4">Current skills, target role requirements, and projected after study plan</p>
          <ResponsiveContainer width="100%" height={290}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e4e4e7" />
              <PolarAngleAxis dataKey="skill" tick={{ fill: "#71717a", fontSize: 11 }} />
              <PolarRadiusAxis angle={90} domain={[50, 100]} tick={{ fill: "#71717a", fontSize: 9 }} />
              <Radar name="Current" dataKey="current" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
              <Radar name="Target Role" dataKey="target" stroke="#ef4444" fill="#ef4444" fillOpacity={0.1} strokeDasharray="5 3" />
              <Radar name="Projected (After Plan)" dataKey="projected" stroke="#22c55e" fill="#22c55e" fillOpacity={0.15} strokeDasharray="3 3" />
              <Legend />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Bar: Current vs Target per skill */}
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <h2 className="text-lg text-zinc-900 mb-1">Current vs Target Score</h2>
          <p className="text-sm text-zinc-500 mb-4">Gap size visualized per skill area</p>
          <ResponsiveContainer width="100%" height={290}>
            <BarChart data={gapBarData} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis type="number" domain={[0, 100]} stroke="#71717a" />
              <YAxis dataKey="skill" type="category" stroke="#71717a" tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Current" fill="#3b82f6" radius={[0, 4, 4, 0]} />
              <Bar dataKey="Target" fill="#e4e4e7" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Tabs: Gaps | Study Plan ───────────────────────────── */}
      <div className="bg-white rounded-xl border border-zinc-200 mb-8">
        <div className="flex items-center border-b border-zinc-200 px-6">
          <button
            onClick={() => setActiveTab("gaps")}
            className={`py-4 px-2 mr-6 text-sm border-b-2 transition-colors ${
              activeTab === "gaps"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-zinc-600 hover:text-zinc-900"
            }`}
          >
            Skill Gaps to Address
          </button>
          <button
            onClick={() => setActiveTab("plan")}
            className={`py-4 px-2 text-sm border-b-2 transition-colors ${
              activeTab === "plan"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-zinc-600 hover:text-zinc-900"
            }`}
          >
            6-Week Study Plan
          </button>
        </div>

        {activeTab === "gaps" && (
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-4 text-sm text-zinc-600 mb-2">
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-red-100 rounded border border-red-200" />High Priority</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-amber-100 rounded border border-amber-200" />Medium Priority</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-blue-100 rounded border border-blue-200" />Low Priority</div>
            </div>
            {skillGaps.map((gap) => {
              const styles = priorityColor(gap.priority);
              const isOpen = expandedGap === gap.id;
              return (
                <div key={gap.id} className={`rounded-xl border-2 ${styles.border} overflow-hidden`}>
                  <div
                    className="p-5 cursor-pointer flex items-start justify-between gap-4"
                    onClick={() => setExpandedGap(isOpen ? null : gap.id)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-base text-zinc-900">{gap.skill}</h3>
                        <span className={`px-2 py-0.5 text-xs rounded-full ${styles.badge}`}>
                          {gap.priority} priority
                        </span>
                      </div>
                      <p className="text-sm text-zinc-600 mb-3">{gap.description}</p>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-zinc-700">Current: {gap.current}%</span>
                        <span className="text-zinc-700">Target: {gap.target}%</span>
                      </div>
                      <div className="relative w-full h-2.5 bg-zinc-200 rounded-full overflow-hidden">
                        <div className={`absolute h-full rounded-full ${styles.bar}`} style={{ width: `${gap.current}%` }} />
                        <div className="absolute h-full border-r-2 border-zinc-700 border-dashed" style={{ left: `${gap.target}%` }} />
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-2xl text-zinc-900">{gap.gap}%</div>
                      <div className="text-xs text-zinc-500">gap</div>
                      <div className="mt-2 text-zinc-400">
                        {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </div>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="px-5 pb-5 border-t border-zinc-200/60 pt-4">
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <div className="text-xs text-zinc-500 mb-2">Key Topics to Study</div>
                          <ul className="space-y-1">
                            {gap.topics.map((t) => (
                              <li key={t} className="flex items-center gap-2 text-sm text-zinc-700">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full flex-shrink-0" />
                                {t}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <div className="text-xs text-zinc-500 mb-2">Resources Available</div>
                          <div className="text-2xl text-zinc-900 mb-1">{gap.resources}</div>
                          <div className="text-sm text-zinc-600">courses, articles & videos</div>
                        </div>
                        <div>
                          <div className="text-xs text-zinc-500 mb-2">Estimated Study Time</div>
                          <div className="text-2xl text-zinc-900 mb-1">{gap.studyHours}h</div>
                          <div className="text-sm text-zinc-600">to close this gap</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 mt-4">
                        <Link
                          to="/candidate/recommendations"
                          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          View Resources
                        </Link>
                        <Link
                          to="/candidate/practice"
                          className="px-4 py-2 border border-zinc-300 text-zinc-700 text-sm rounded-lg hover:bg-zinc-50 transition-colors"
                        >
                          Practice Now
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "plan" && (
          <div className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h3 className="text-base text-zinc-900">Personalized 6-Week Study Plan</h3>
                <p className="text-sm text-zinc-500">Prioritized to close your highest-impact gaps first</p>
              </div>
            </div>
            <div className="relative pl-8">
              {/* Vertical timeline line */}
              <div className="absolute left-3.5 top-0 bottom-0 w-0.5 bg-zinc-200" />
              <div className="space-y-6">
                {weeklyPlan.map((week, index) => (
                  <div key={week.week} className="relative">
                    <div
                      className={`absolute -left-5 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-white text-xs ${
                        index < 2 ? "bg-blue-600" : index < 4 ? "bg-indigo-600" : "bg-purple-600"
                      }`}
                    >
                      {index + 1}
                    </div>
                    <div className="bg-zinc-50 rounded-xl border border-zinc-200 p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="text-sm text-zinc-500">{week.week}</div>
                          <div className="text-base text-zinc-900">{week.focus}</div>
                        </div>
                        <div className="flex items-center gap-1.5 text-sm text-zinc-600">
                          <Clock className="w-4 h-4" />
                          {week.hours}h/week
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {week.tasks.map((task) => (
                          <span key={task} className="px-2.5 py-1 bg-white border border-zinc-200 text-xs text-zinc-700 rounded-lg">
                            {task}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Strengths + CTA ───────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-2 mb-6">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            <h2 className="text-lg text-zinc-900">Your Strengths</h2>
          </div>
          <div className="space-y-4">
            {strengths.map((s) => (
              <div key={s.skill} className="p-4 bg-green-50 border border-green-200 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm text-zinc-900">{s.skill}</h3>
                  <span className="text-lg text-green-700">{s.score}%</span>
                </div>
                <p className="text-xs text-zinc-600 mb-3">{s.description}</p>
                <div className="w-full h-2 bg-green-200 rounded-full overflow-hidden">
                  <div className="h-full bg-green-600 rounded-full" style={{ width: `${s.score}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg text-blue-900">Smart Improvement Plan</h3>
          </div>
          <div className="space-y-2.5 text-sm text-blue-700 mb-6 flex-1">
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-1.5 flex-shrink-0" />
              <span>Closing Communication gap will unlock 3 new matching jobs</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-1.5 flex-shrink-0" />
              <span>State Management + Testing will raise readiness from 85% → ~92%</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-1.5 flex-shrink-0" />
              <span>Follow the 6-week plan at just 4-6h/week to see measurable progress</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-1.5 flex-shrink-0" />
              <span>Practice assessments reinforce learning and update your score in real time</span>
            </div>
          </div>
          <div className="space-y-2">
            <Link
              to="/candidate/recommendations"
              className="block px-4 py-2.5 bg-blue-600 text-white text-center text-sm rounded-lg hover:bg-blue-700 transition-colors"
            >
              Get Personalized Recommendations
            </Link>
            <Link
              to="/candidate/practice"
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-blue-300 text-blue-700 text-sm rounded-lg hover:bg-blue-50 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              Practice Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

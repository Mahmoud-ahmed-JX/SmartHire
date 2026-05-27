import { Link } from "react-router-dom";
import { TrendingUp, Target, Award, BookOpen, ArrowRight, Zap, CheckCircle2, Lock } from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts";

// ─── SVG Gauge Component ──────────────────────────────────────────────────────
function ReadinessGauge({ score }: { score: number }) {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const gaugeArc = circumference * 0.75; // 270-degree arc
  const fillLength = (score / 100) * gaugeArc;

  const color = score >= 80 ? "#22c55e" : score >= 60 ? "#3b82f6" : "#f59e0b";

  return (
    <svg viewBox="0 0 200 200" className="w-52 h-52">
      {/* Background track */}
      <circle
        cx="100" cy="100" r={radius}
        fill="none"
        stroke="#e4e4e7"
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={`${gaugeArc} ${circumference - gaugeArc}`}
        transform="rotate(135 100 100)"
      />
      {/* Filled arc */}
      <circle
        cx="100" cy="100" r={radius}
        fill="none"
        stroke={color}
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={`${fillLength} ${circumference}`}
        transform="rotate(135 100 100)"
      />
      {/* Score text */}
      <text x="100" y="96" textAnchor="middle" fill="#18181b" fontSize="28" fontWeight="600">{score}%</text>
      <text x="100" y="118" textAnchor="middle" fill="#71717a" fontSize="12">Readiness</text>
    </svg>
  );
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const progressOverTime = [
  { date: "Jan", score: 62 },
  { date: "Feb", score: 68 },
  { date: "Mar", score: 74 },
  { date: "Apr", score: 85 },
];

const categoryScores = [
  { category: "Technical Skills", current: 88, industry: 75 },
  { category: "Problem Solving", current: 85, industry: 72 },
  { category: "Communication", current: 78, industry: 80 },
  { category: "Experience", current: 90, industry: 70 },
  { category: "Education", current: 85, industry: 75 },
];

const radarData = [
  { skill: "React", you: 92, roleReq: 85 },
  { skill: "TypeScript", you: 88, roleReq: 80 },
  { skill: "CSS/UI", you: 80, roleReq: 75 },
  { skill: "Testing", you: 72, roleReq: 80 },
  { skill: "Communication", you: 78, roleReq: 85 },
  { skill: "System Design", you: 82, roleReq: 80 },
];

const roleReadiness = [
  { role: "Senior Frontend Developer", readiness: 85, status: "Ready", color: "green" },
  { role: "Frontend Lead Engineer", readiness: 72, status: "Almost Ready", color: "blue" },
  { role: "Full Stack Developer", readiness: 68, status: "In Progress", color: "amber" },
  { role: "React Architect", readiness: 55, status: "Needs Work", color: "red" },
];

const scoreComposition = [
  { source: "Official Assessments", weight: 45, score: 88, contribution: 39.6 },
  { source: "Practice Sessions", weight: 35, score: 82, contribution: 28.7 },
  { source: "Profile & Experience", weight: 20, score: 85, contribution: 17.0 },
];

const milestones = [
  { label: "Candidate Stage", threshold: 60, icon: "📋", reached: true },
  { label: "Interview Ready", threshold: 75, icon: "🎯", reached: true },
  { label: "Top Candidate", threshold: 85, icon: "⭐", reached: true },
  { label: "Elite Talent", threshold: 95, icon: "🏆", reached: false },
];

export default function ReadinessScore() {
  const readinessScore = 85;

  return (
    <div className="p-8 bg-zinc-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-2xl text-zinc-900">Readiness Score</h1>
        <p className="text-zinc-600 mt-1">
          Your overall preparedness score — calculated from assessments, practice, and profile
        </p>
      </div>

      {/* ── Hero: Gauge + Stats ──────────────────────────────── */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-2xl mb-8 text-white">
        <div className="flex flex-col lg:flex-row items-center gap-8">
          {/* Gauge */}
          <div className="flex-shrink-0 flex flex-col items-center">
            <ReadinessGauge score={readinessScore} />
            <span className="mt-2 px-3 py-1 bg-green-500/20 border border-green-400/40 text-green-300 rounded-full text-sm">
              ✓ Top Candidate
            </span>
          </div>

          {/* Headline Stats */}
          <div className="flex-1 grid grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Award className="w-5 h-5 text-yellow-300" />
                <span className="text-sm text-blue-100">Peer Ranking</span>
              </div>
              <div className="text-3xl text-white mb-1">Top 15%</div>
              <div className="text-xs text-blue-200">Among 1,247 candidates</div>
            </div>

            <div className="bg-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-green-300" />
                <span className="text-sm text-blue-100">Growth</span>
              </div>
              <div className="text-3xl text-white mb-1">+23%</div>
              <div className="text-xs text-blue-200">Since you started (Jan 2026)</div>
            </div>

            <div className="bg-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-5 h-5 text-purple-300" />
                <span className="text-sm text-blue-100">To Goal (95%)</span>
              </div>
              <div className="text-3xl text-white mb-1">10%</div>
              <div className="text-xs text-blue-200">Keep it up!</div>
            </div>

            <div className="bg-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-5 h-5 text-amber-300" />
                <span className="text-sm text-blue-100">Assessments</span>
              </div>
              <div className="text-3xl text-white mb-1">8</div>
              <div className="text-xs text-blue-200">Completed</div>
            </div>

            <div className="bg-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="w-5 h-5 text-cyan-300" />
                <span className="text-sm text-blue-100">Practice Sessions</span>
              </div>
              <div className="text-3xl text-white mb-1">14</div>
              <div className="text-xs text-blue-200">Completed</div>
            </div>

            <div className="bg-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-300" />
                <span className="text-sm text-blue-100">Roles Ready</span>
              </div>
              <div className="text-3xl text-white mb-1">1 / 4</div>
              <div className="text-xs text-blue-200">Target roles</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Milestones ───────────────────────────────────────── */}
      <div className="bg-white p-6 rounded-xl border border-zinc-200 mb-8">
        <h2 className="text-lg text-zinc-900 mb-6">Readiness Milestones</h2>
        <div className="relative">
          {/* Track line */}
          <div className="absolute top-6 left-6 right-6 h-0.5 bg-zinc-200" />
          <div
            className="absolute top-6 left-6 h-0.5 bg-blue-600 transition-all"
            style={{ width: `${(readinessScore / 100) * 100}%` }}
          />
          <div className="flex justify-between relative">
            {milestones.map((m) => (
              <div key={m.label} className="flex flex-col items-center gap-2 w-24">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center text-xl border-2 ${
                    m.reached
                      ? "bg-blue-600 border-blue-600 shadow-lg shadow-blue-200"
                      : "bg-white border-zinc-300"
                  }`}
                >
                  {m.reached ? m.icon : <Lock className="w-5 h-5 text-zinc-400" />}
                </div>
                <div className="text-center">
                  <div className={`text-xs ${m.reached ? "text-blue-600" : "text-zinc-400"}`}>
                    {m.threshold}%
                  </div>
                  <div className={`text-xs ${m.reached ? "text-zinc-700" : "text-zinc-400"}`}>
                    {m.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Role-Specific Readiness ──────────────────────────── */}
      <div className="bg-white p-6 rounded-xl border border-zinc-200 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg text-zinc-900">Role-Specific Readiness</h2>
          <Link to="/candidate/jobs" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
            Browse matching jobs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="space-y-4">
          {roleReadiness.map((role) => (
            <div key={role.role} className="flex items-center gap-4">
              <div className="w-56 text-sm text-zinc-700 flex-shrink-0">{role.role}</div>
              <div className="flex-1">
                <div className="relative w-full h-3 bg-zinc-100 rounded-full overflow-hidden">
                  <div
                    className={`absolute h-full rounded-full ${
                      role.color === "green" ? "bg-green-500" :
                      role.color === "blue" ? "bg-blue-500" :
                      role.color === "amber" ? "bg-amber-500" : "bg-red-400"
                    }`}
                    style={{ width: `${role.readiness}%` }}
                  />
                </div>
              </div>
              <div className="w-12 text-right text-sm text-zinc-900">{role.readiness}%</div>
              <span
                className={`text-xs px-2 py-1 rounded-full w-28 text-center ${
                  role.color === "green" ? "bg-green-50 text-green-700" :
                  role.color === "blue" ? "bg-blue-50 text-blue-700" :
                  role.color === "amber" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"
                }`}
              >
                {role.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Score Composition ────────────────────────────────── */}
      <div className="bg-white p-6 rounded-xl border border-zinc-200 mb-8">
        <h2 className="text-lg text-zinc-900 mb-2">How Your Score Is Calculated</h2>
        <p className="text-sm text-zinc-500 mb-6">
          Your readiness score is a weighted combination of three data sources.
        </p>
        <div className="grid grid-cols-3 gap-4">
          {scoreComposition.map((src) => (
            <div key={src.source} className="p-5 bg-zinc-50 rounded-xl border border-zinc-200">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="text-sm text-zinc-900">{src.source}</div>
                  <div className="text-xs text-zinc-500 mt-1">Weight: {src.weight}%</div>
                </div>
                <span className="text-lg text-zinc-900">{src.score}%</span>
              </div>
              <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden mb-2">
                <div className="h-full bg-blue-600 rounded-full" style={{ width: `${src.score}%` }} />
              </div>
              <div className="text-xs text-blue-600">
                Contributes {src.contribution.toFixed(1)}pts to total
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Charts Row ───────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        {/* Radar: You vs Role Requirements */}
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <h2 className="text-lg text-zinc-900 mb-1">Skills vs Role Requirements</h2>
          <p className="text-sm text-zinc-500 mb-4">Senior Frontend Developer target</p>
          <ResponsiveContainer width="100%" height={270}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e4e4e7" />
              <PolarAngleAxis dataKey="skill" tick={{ fill: "#71717a", fontSize: 11 }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#71717a", fontSize: 9 }} />
              <Radar name="Your Level" dataKey="you" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.35} />
              <Radar name="Role Requirement" dataKey="roleReq" stroke="#22c55e" fill="#22c55e" fillOpacity={0.15} strokeDasharray="5 3" />
              <Legend />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Line: Progress Over Time */}
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <h2 className="text-lg text-zinc-900 mb-1">Progress Over Time</h2>
          <p className="text-sm text-zinc-500 mb-4">Readiness score growth since January</p>
          <ResponsiveContainer width="100%" height={270}>
            <LineChart data={progressOverTime}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey="date" stroke="#71717a" />
              <YAxis stroke="#71717a" domain={[50, 100]} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ fill: "#3b82f6", r: 5 }}
                name="Readiness %"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Category Breakdown ───────────────────────────────── */}
      <div className="bg-white p-6 rounded-xl border border-zinc-200 mb-8">
        <h2 className="text-lg text-zinc-900 mb-6">Category Breakdown vs Industry Average</h2>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={categoryScores} layout="vertical" margin={{ left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
            <XAxis type="number" domain={[0, 100]} stroke="#71717a" />
            <YAxis dataKey="category" type="category" stroke="#71717a" tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="current" fill="#3b82f6" name="Your Score" radius={[0, 4, 4, 0]} />
            <Bar dataKey="industry" fill="#cbd5e1" name="Industry Avg" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ── Bottom Actions ───────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <h3 className="text-lg text-zinc-900 mb-4">What This Score Means</h3>
          <div className="space-y-3 text-sm text-zinc-700">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>You're competitive for senior frontend positions</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>Technical skills are above market average</span>
            </div>
            <div className="flex items-start gap-2">
              <Target className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
              <span>Communication and Testing need attention</span>
            </div>
            <div className="flex items-start gap-2">
              <TrendingUp className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
              <span>On track to reach Elite Talent (95%) in ~2 months</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <h3 className="text-lg text-zinc-900 mb-4">Quick Actions</h3>
          <div className="space-y-2">
            <Link
              to="/candidate/skill-gaps"
              className="flex items-center justify-between px-4 py-2.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm"
            >
              <span>View Skill Gaps</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/candidate/recommendations"
              className="flex items-center justify-between px-4 py-2.5 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-sm"
            >
              <span>Get Recommendations</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/candidate/practice"
              className="flex items-center justify-between px-4 py-2.5 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-sm"
            >
              <span>Practice Assessments</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/candidate/jobs"
              className="flex items-center justify-between px-4 py-2.5 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-sm"
            >
              <span>Browse Matching Jobs</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 p-6 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-5 h-5 text-green-600" />
            <h3 className="text-lg text-green-900">Keep It Up!</h3>
          </div>
          <p className="text-sm text-green-700 mb-4">
            You've improved by <span className="font-semibold">+23%</span> in just 4 months. Focus on Communication
            and Testing to break into the Top 5% and unlock the Elite Talent badge.
          </p>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-green-700">Current</span>
              <span className="text-green-900">85%</span>
            </div>
            <div className="w-full h-2 bg-green-200 rounded-full overflow-hidden">
              <div className="h-full bg-green-600 rounded-full" style={{ width: "85%" }} />
            </div>
            <div className="flex items-center justify-between text-xs text-green-600">
              <span>Goal: 95%</span>
              <span>10% to go</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

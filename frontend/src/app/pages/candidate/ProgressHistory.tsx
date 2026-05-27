import { Calendar, TrendingUp, Target, Award } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const progressData = [
  { date: "Jan 1", score: 62 },
  { date: "Jan 15", score: 65 },
  { date: "Feb 1", score: 68 },
  { date: "Feb 15", score: 72 },
  { date: "Mar 1", score: 74 },
  { date: "Mar 15", score: 78 },
  { date: "Apr 1", score: 82 },
  { date: "Apr 15", score: 85 },
];

const assessmentHistory = [
  {
    id: 1,
    title: "React & Modern JavaScript",
    date: "2026-04-12",
    score: 92,
    type: "practice",
    duration: 45,
  },
  {
    id: 2,
    title: "Frontend Development Fundamentals",
    date: "2026-04-10",
    score: 88,
    type: "practice",
    duration: 30,
  },
  {
    id: 3,
    title: "Senior Frontend Developer Assessment",
    date: "2026-04-08",
    score: 85,
    type: "job-application",
    duration: 50,
    company: "TechCorp Inc.",
  },
  {
    id: 4,
    title: "Problem Solving & Algorithms",
    date: "2026-04-05",
    score: 85,
    type: "practice",
    duration: 40,
  },
  {
    id: 5,
    title: "TypeScript Mastery",
    date: "2026-03-28",
    score: 78,
    type: "practice",
    duration: 35,
  },
  {
    id: 6,
    title: "React Engineer Assessment",
    date: "2026-03-25",
    score: 82,
    type: "job-application",
    duration: 42,
    company: "StartupXYZ",
  },
];

const milestones = [
  { date: "2026-04-12", title: "Reached 85% readiness score", type: "achievement" },
  { date: "2026-04-08", title: "Completed 10th practice assessment", type: "achievement" },
  { date: "2026-03-15", title: "Improved by 10% in one month", type: "progress" },
  { date: "2026-02-20", title: "First job application submitted", type: "milestone" },
];

export default function ProgressHistory() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl text-zinc-900">Progress & History</h1>
        <p className="text-zinc-600 mt-1">Track your improvement journey over time</p>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">+23%</span>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">85%</div>
          <div className="text-sm text-zinc-600">Current Score</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">12</div>
          <div className="text-sm text-zinc-600">Assessments Taken</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-indigo-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">8.5</div>
          <div className="text-sm text-zinc-600">Hours Practiced</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Award className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">4</div>
          <div className="text-sm text-zinc-600">Milestones Reached</div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-zinc-200 mb-8">
        <h2 className="text-lg text-zinc-900 mb-6">Score Progression</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={progressData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
            <XAxis dataKey="date" stroke="#71717a" />
            <YAxis stroke="#71717a" domain={[0, 100]} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="score"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={{ fill: "#3b82f6", r: 4 }}
              key="score-line"
              id="score-line"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white p-6 rounded-xl border border-zinc-200">
          <h2 className="text-lg text-zinc-900 mb-6">Assessment History</h2>
          <div className="space-y-3">
            {assessmentHistory.map((assessment) => (
              <div key={assessment.id} className="p-4 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-sm text-zinc-900">{assessment.title}</h3>
                      <span
                        className={`px-2 py-1 text-xs rounded ${
                          assessment.type === "job-application"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-green-50 text-green-700"
                        }`}
                      >
                        {assessment.type === "job-application" ? "Job Application" : "Practice"}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-zinc-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{assessment.date}</span>
                      </div>
                      <span>•</span>
                      <span>{assessment.duration} min</span>
                      {assessment.company && (
                        <>
                          <span>•</span>
                          <span>{assessment.company}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <div className="text-2xl text-zinc-900">{assessment.score}%</div>
                    <div className="text-xs text-zinc-600">Score</div>
                  </div>
                </div>
                <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      assessment.score >= 90
                        ? "bg-green-600"
                        : assessment.score >= 80
                        ? "bg-blue-600"
                        : "bg-amber-600"
                    }`}
                    style={{ width: `${assessment.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <h2 className="text-lg text-zinc-900 mb-6">Milestones</h2>
          <div className="space-y-4">
            {milestones.map((milestone, index) => (
              <div key={index} className="flex items-start gap-3">
                <div
                  className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                    milestone.type === "achievement"
                      ? "bg-green-600"
                      : milestone.type === "progress"
                      ? "bg-blue-600"
                      : "bg-purple-600"
                  }`}
                />
                <div>
                  <div className="text-sm text-zinc-900 mb-1">{milestone.title}</div>
                  <div className="text-xs text-zinc-600">{milestone.date}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

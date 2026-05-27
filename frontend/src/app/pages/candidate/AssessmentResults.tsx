import { Link } from "react-router-dom";
import { CheckCircle2, TrendingUp, Target, BookOpen, ArrowRight } from "lucide-react";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from "recharts";

const skillsData = [
  { skill: "React", score: 92 },
  { skill: "TypeScript", score: 88 },
  { skill: "State Management", score: 85 },
  { skill: "Problem Solving", score: 90 },
  { skill: "Communication", score: 78 },
];

const sectionResults = [
  { name: "React & Component Design", score: 18, total: 20, percentage: 90 },
  { name: "TypeScript & Type Safety", score: 17, total: 20, percentage: 85 },
  { name: "State Management", score: 16, total: 20, percentage: 80 },
  { name: "Problem Solving", score: 9, total: 10, percentage: 90 },
  { name: "Communication & Teamwork", score: 8, total: 10, percentage: 80 },
];

export default function AssessmentResults() {
  return (
    <div className="p-8">
      <div className="mb-8 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-10 h-10 text-green-600" />
        </div>
        <h1 className="text-3xl text-zinc-900 mb-2">Assessment Complete!</h1>
        <p className="text-zinc-600">Great job! Here's how you performed</p>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <div className="text-4xl text-zinc-900 mb-1">88%</div>
          <div className="text-sm text-zinc-600">Overall Score</div>
          <span className="inline-block mt-2 px-2 py-1 bg-green-50 text-green-700 text-xs rounded">Excellent</span>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
          </div>
          <div className="text-4xl text-zinc-900 mb-1">68/80</div>
          <div className="text-sm text-zinc-600">Questions Correct</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-indigo-600" />
            </div>
          </div>
          <div className="text-4xl text-zinc-900 mb-1">42</div>
          <div className="text-sm text-zinc-600">Minutes Taken</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <div className="text-4xl text-zinc-900 mb-1">Top 15%</div>
          <div className="text-sm text-zinc-600">Ranking</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="col-span-2 bg-white p-6 rounded-xl border border-zinc-200">
          <h2 className="text-lg text-zinc-900 mb-6">Section Breakdown</h2>
          <div className="space-y-4">
            {sectionResults.map((section) => (
              <div key={section.name}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-zinc-700">{section.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-zinc-900">
                      {section.score}/{section.total}
                    </span>
                    <span className="text-sm text-zinc-600">({section.percentage}%)</span>
                  </div>
                </div>
                <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      section.percentage >= 85
                        ? "bg-green-600"
                        : section.percentage >= 70
                        ? "bg-blue-600"
                        : "bg-amber-600"
                    }`}
                    style={{ width: `${section.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <h2 className="text-lg text-zinc-900 mb-6">Skills Profile</h2>
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={skillsData}>
              <PolarGrid stroke="#e4e4e7" />
              <PolarAngleAxis dataKey="skill" tick={{ fill: "#71717a", fontSize: 11 }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#71717a" }} />
              <Radar dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <h2 className="text-lg text-zinc-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            Strengths
          </h2>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-sm text-zinc-900">React Component Design</div>
                <div className="text-xs text-zinc-600">You excel at component architecture and composition</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-sm text-zinc-900">Problem Solving</div>
                <div className="text-xs text-zinc-600">Strong analytical and debugging skills</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-sm text-zinc-900">TypeScript</div>
                <div className="text-xs text-zinc-600">Good understanding of type systems</div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <h2 className="text-lg text-zinc-900 mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            Areas for Improvement
          </h2>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Target className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-sm text-zinc-900">Communication Skills</div>
                <div className="text-xs text-zinc-600">Practice explaining technical concepts clearly</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Target className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-sm text-zinc-900">State Management</div>
                <div className="text-xs text-zinc-600">Review advanced patterns and best practices</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl mb-8">
        <h2 className="text-lg text-blue-900 mb-3">Next Steps</h2>
        <div className="grid grid-cols-3 gap-4">
          <Link
            to="/candidate/skill-gaps"
            className="p-4 bg-white border border-blue-200 rounded-lg hover:shadow-md transition-all"
          >
            <BookOpen className="w-6 h-6 text-blue-600 mb-2" />
            <div className="text-sm text-zinc-900 mb-1">View Skill Gaps</div>
            <div className="text-xs text-zinc-600">Detailed analysis</div>
          </Link>
          <Link
            to="/candidate/recommendations"
            className="p-4 bg-white border border-blue-200 rounded-lg hover:shadow-md transition-all"
          >
            <Target className="w-6 h-6 text-blue-600 mb-2" />
            <div className="text-sm text-zinc-900 mb-1">Get Recommendations</div>
            <div className="text-xs text-zinc-600">Personalized tips</div>
          </Link>
          <Link
            to="/candidate/practice"
            className="p-4 bg-white border border-blue-200 rounded-lg hover:shadow-md transition-all"
          >
            <TrendingUp className="w-6 h-6 text-blue-600 mb-2" />
            <div className="text-sm text-zinc-900 mb-1">Practice More</div>
            <div className="text-xs text-zinc-600">Improve your score</div>
          </Link>
        </div>
      </div>

      <div className="flex items-center justify-center gap-4">
        <Link
          to="/candidate"
          className="px-6 py-2.5 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors"
        >
          Back to Dashboard
        </Link>
        <Link
          to="/candidate/jobs"
          className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Browse Jobs
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

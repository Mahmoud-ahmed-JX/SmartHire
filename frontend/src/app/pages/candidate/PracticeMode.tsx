import { Link } from "react-router-dom";
import { Play, Clock, Target, TrendingUp, Lock } from "lucide-react";

const practiceTests = [
  {
    id: 1,
    title: "Frontend Development Fundamentals",
    description: "Test your knowledge of HTML, CSS, and JavaScript basics",
    duration: 30,
    questions: 40,
    difficulty: "beginner",
    completed: true,
    lastScore: 88,
  },
  {
    id: 2,
    title: "React & Modern JavaScript",
    description: "Advanced React concepts, hooks, and state management",
    duration: 45,
    questions: 50,
    difficulty: "intermediate",
    completed: true,
    lastScore: 92,
  },
  {
    id: 3,
    title: "TypeScript Mastery",
    description: "Type systems, interfaces, generics, and advanced patterns",
    duration: 35,
    questions: 45,
    difficulty: "advanced",
    completed: false,
    lastScore: null,
  },
  {
    id: 4,
    title: "System Design for Frontend",
    description: "Architecture, performance, scalability, and best practices",
    duration: 40,
    questions: 30,
    difficulty: "advanced",
    completed: false,
    lastScore: null,
  },
  {
    id: 5,
    title: "Problem Solving & Algorithms",
    description: "Data structures, algorithms, and coding challenges",
    duration: 50,
    questions: 25,
    difficulty: "intermediate",
    completed: true,
    lastScore: 85,
  },
  {
    id: 6,
    title: "Soft Skills Assessment",
    description: "Communication, teamwork, and leadership scenarios",
    duration: 25,
    questions: 30,
    difficulty: "beginner",
    completed: false,
    lastScore: null,
  },
];

export default function PracticeMode() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl text-zinc-900">Practice Mode</h1>
        <p className="text-zinc-600 mt-1">Improve your skills without the pressure of a real application</p>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">12</div>
          <div className="text-sm text-zinc-600">Tests Taken</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">+8%</span>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">88%</div>
          <div className="text-sm text-zinc-600">Average Score</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-indigo-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">8.5</div>
          <div className="text-sm text-zinc-600">Hours Practiced</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">85%</div>
          <div className="text-sm text-zinc-600">Readiness Score</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 mb-6">
        <div className="p-4 border-b border-zinc-200 flex items-center gap-2">
          <button className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-sm">
            All Tests
          </button>
          <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-sm">
            Completed
          </button>
          <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-sm">
            Not Started
          </button>
        </div>

        <div className="p-6 space-y-4">
          {practiceTests.map((test) => (
            <div
              key={test.id}
              className="p-6 border border-zinc-200 rounded-xl hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg text-zinc-900">{test.title}</h3>
                    <span
                      className={`px-2 py-1 text-xs rounded ${
                        test.difficulty === "beginner"
                          ? "bg-green-50 text-green-700"
                          : test.difficulty === "intermediate"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-purple-50 text-purple-700"
                      }`}
                    >
                      {test.difficulty}
                    </span>
                    {test.completed && (
                      <span className="px-2 py-1 bg-zinc-100 text-zinc-700 text-xs rounded">
                        Score: {test.lastScore}%
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-zinc-600 mb-3">{test.description}</p>
                  <div className="flex items-center gap-4 text-sm text-zinc-600">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{test.duration} min</span>
                    </div>
                    <span>•</span>
                    <span>{test.questions} questions</span>
                  </div>
                </div>
                {test.completed ? (
                  <Link
                    to={`/candidate/assessment/${test.id}`}
                    className="flex items-center gap-2 px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    <Play className="w-4 h-4" />
                    Retry
                  </Link>
                ) : (
                  <Link
                    to={`/candidate/assessment/${test.id}`}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Play className="w-4 h-4" />
                    Start
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <h2 className="text-lg text-zinc-900 mb-4">Your Progress</h2>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-zinc-600">Beginner Tests</span>
                <span className="text-zinc-900">2/2 completed</span>
              </div>
              <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                <div className="h-full bg-green-600 rounded-full" style={{ width: "100%" }} />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-zinc-600">Intermediate Tests</span>
                <span className="text-zinc-900">1/2 completed</span>
              </div>
              <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full" style={{ width: "50%" }} />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-zinc-600">Advanced Tests</span>
                <span className="text-zinc-900">0/2 completed</span>
              </div>
              <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                <div className="h-full bg-purple-600 rounded-full" style={{ width: "0%" }} />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl">
          <h3 className="text-lg text-blue-900 mb-3">Why Practice?</h3>
          <div className="space-y-2 text-sm text-blue-700">
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-1.5 flex-shrink-0" />
              <span>Familiarize yourself with the assessment format</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-1.5 flex-shrink-0" />
              <span>Identify your strengths and weaknesses</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-1.5 flex-shrink-0" />
              <span>Build confidence before applying to jobs</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-1.5 flex-shrink-0" />
              <span>Get personalized recommendations for improvement</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

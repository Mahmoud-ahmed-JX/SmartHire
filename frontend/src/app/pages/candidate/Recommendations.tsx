import { Link } from "react-router-dom";
import { BookOpen, Video, FileText, ExternalLink, Star, Clock, Target } from "lucide-react";

const recommendations = [
  {
    id: 1,
    title: "Improve Communication Skills",
    description: "Based on your recent assessment, focus on technical communication",
    priority: "high",
    type: "skill",
    resources: [
      { type: "course", title: "Technical Communication for Developers", platform: "Coursera", duration: "4 weeks", rating: 4.8 },
      { type: "article", title: "How to Explain Technical Concepts Clearly", source: "Medium", duration: "10 min", rating: 4.5 },
      { type: "video", title: "Presentation Skills for Engineers", platform: "YouTube", duration: "45 min", rating: 4.7 },
    ],
  },
  {
    id: 2,
    title: "Master State Management Patterns",
    description: "Strengthen your understanding of Redux, Zustand, and Context API",
    priority: "high",
    type: "skill",
    resources: [
      { type: "course", title: "Advanced React State Management", platform: "Frontend Masters", duration: "6 hours", rating: 4.9 },
      { type: "course", title: "Redux Toolkit Complete Guide", platform: "Udemy", duration: "8 hours", rating: 4.6 },
      { type: "article", title: "When to Use Context vs Redux", source: "Dev.to", duration: "15 min", rating: 4.4 },
    ],
  },
  {
    id: 3,
    title: "Practice More Assessments",
    description: "Take additional practice tests to improve your scores",
    priority: "medium",
    type: "practice",
    resources: [
      { type: "practice", title: "TypeScript Mastery Assessment", platform: "SmartHire", duration: "35 min", rating: 4.8 },
      { type: "practice", title: "System Design for Frontend", platform: "SmartHire", duration: "40 min", rating: 4.7 },
    ],
  },
];

const jobRecommendations = [
  {
    id: 1,
    title: "Senior Frontend Developer",
    company: "TechCorp Inc.",
    match: 95,
    location: "San Francisco, CA",
    reason: "Perfect match for your React and TypeScript skills",
  },
  {
    id: 2,
    title: "React Engineer",
    company: "StartupXYZ",
    match: 92,
    location: "Remote",
    reason: "Your state management expertise is highly valued here",
  },
];

export default function Recommendations() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl text-zinc-900">Personalized Recommendations</h1>
        <p className="text-zinc-600 mt-1">Curated learning resources and opportunities based on your profile</p>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">12</div>
          <div className="text-sm text-zinc-600">Learning Resources</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-green-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">24</div>
          <div className="text-sm text-zinc-600">Matched Jobs</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Star className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">3</div>
          <div className="text-sm text-zinc-600">Priority Actions</div>
        </div>
      </div>

      <div className="space-y-6 mb-8">
        {recommendations.map((rec) => (
          <div key={rec.id} className="bg-white p-6 rounded-xl border border-zinc-200">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-lg text-zinc-900">{rec.title}</h2>
                  <span
                    className={`px-2 py-1 text-xs rounded ${
                      rec.priority === "high"
                        ? "bg-red-50 text-red-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {rec.priority} priority
                  </span>
                </div>
                <p className="text-sm text-zinc-600">{rec.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {rec.resources.map((resource, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-10 h-10 bg-zinc-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      {resource.type === "course" && <BookOpen className="w-5 h-5 text-zinc-600" />}
                      {resource.type === "video" && <Video className="w-5 h-5 text-zinc-600" />}
                      {resource.type === "article" && <FileText className="w-5 h-5 text-zinc-600" />}
                      {resource.type === "practice" && <Target className="w-5 h-5 text-zinc-600" />}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm text-zinc-900 mb-1">{resource.title}</h3>
                      <div className="flex items-center gap-3 text-xs text-zinc-600">
                        <span>{resource.platform || resource.source}</span>
                        <span>•</span>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{resource.duration}</span>
                        </div>
                        <span>•</span>
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-amber-500" />
                          <span>{resource.rating}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  {resource.type === "practice" ? (
                    <Link
                      to="/candidate/practice"
                      className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Start
                    </Link>
                  ) : (
                    <button className="flex items-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 text-sm rounded-lg hover:bg-zinc-50 transition-colors">
                      View
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-6 rounded-xl border border-zinc-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg text-zinc-900">Recommended Jobs</h2>
          <Link to="/candidate/jobs" className="text-sm text-blue-600 hover:text-blue-700">
            View all
          </Link>
        </div>
        <div className="space-y-3">
          {jobRecommendations.map((job) => (
            <Link
              key={job.id}
              to={`/candidate/jobs/${job.id}`}
              className="flex items-center justify-between p-4 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="text-sm text-zinc-900">{job.title}</h3>
                  <span className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded">{job.match}% match</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-zinc-600 mb-2">
                  <span>{job.company}</span>
                  <span>•</span>
                  <span>{job.location}</span>
                </div>
                <p className="text-xs text-zinc-600">{job.reason}</p>
              </div>
              <button className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors">
                Apply
              </button>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

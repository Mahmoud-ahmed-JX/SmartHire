import { Link } from "react-router-dom";
import { ArrowLeft, Download, Mail, Star, TrendingUp } from "lucide-react";

const shortlist = [
  {
    rank: 1,
    id: 4,
    name: "David Kim",
    email: "d.kim@email.com",
    overallScore: 95,
    technicalScore: 96,
    softSkillsScore: 93,
    experience: "7 years",
    strengths: ["React", "TypeScript", "Leadership"],
  },
  {
    rank: 2,
    id: 1,
    name: "Sarah Johnson",
    email: "sarah.j@email.com",
    overallScore: 92,
    technicalScore: 94,
    softSkillsScore: 88,
    experience: "6 years",
    strengths: ["React", "State Management", "Testing"],
  },
  {
    rank: 3,
    id: 7,
    name: "Rachel Green",
    email: "rachel.g@email.com",
    overallScore: 90,
    technicalScore: 89,
    softSkillsScore: 92,
    experience: "6 years",
    strengths: ["UX", "Communication", "Teamwork"],
  },
  {
    rank: 4,
    id: 3,
    name: "Emily Rodriguez",
    email: "emily.r@email.com",
    overallScore: 88,
    technicalScore: 90,
    softSkillsScore: 85,
    experience: "5 years",
    strengths: ["TypeScript", "Node.js", "APIs"],
  },
];

export default function RankedShortlist() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <Link to="/hr/campaigns/1" className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Campaign
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl text-zinc-900">Ranked Shortlist</h1>
            <p className="text-zinc-600 mt-1">Top candidates automatically qualified based on threshold rules</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/hr/campaigns/1/compare"
              className="flex items-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              Compare Selected
            </Link>
            <button className="flex items-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors">
              <Download className="w-4 h-4" />
              Export
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Mail className="w-4 h-4" />
              Send Interview Invites
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Star className="w-5 h-5 text-green-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">18</div>
          <div className="text-sm text-zinc-600">Qualified Candidates</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">91%</div>
          <div className="text-sm text-zinc-600">Average Score</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">14.5%</div>
          <div className="text-sm text-zinc-600">Qualification Rate</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Star className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">5.8</div>
          <div className="text-sm text-zinc-600">Avg Experience (years)</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200">
        <div className="p-4 border-b border-zinc-200">
          <div className="flex items-center gap-2">
            <input type="checkbox" className="rounded" />
            <span className="text-sm text-zinc-700">Select all ({shortlist.length} candidates)</span>
          </div>
        </div>

        <div className="divide-y divide-zinc-100">
          {shortlist.map((candidate) => (
            <div key={candidate.id} className="p-6 hover:bg-zinc-50 transition-colors">
              <div className="flex items-start gap-6">
                <input type="checkbox" className="mt-1 rounded" />

                <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex-shrink-0">
                  <span className="text-lg text-white">#{candidate.rank}</span>
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <Link
                        to={`/hr/campaigns/1/applicants/${candidate.id}`}
                        className="text-lg text-zinc-900 hover:text-blue-600"
                      >
                        {candidate.name}
                      </Link>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-sm text-zinc-600">{candidate.email}</span>
                        <span className="text-sm text-zinc-600">•</span>
                        <span className="text-sm text-zinc-600">{candidate.experience} experience</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl text-zinc-900 mb-1">{candidate.overallScore}%</div>
                      <div className="text-xs text-zinc-600">Overall Score</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 mb-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-zinc-600">Technical Score</span>
                        <span className="text-sm text-zinc-900">{candidate.technicalScore}%</span>
                      </div>
                      <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full"
                          style={{ width: `${candidate.technicalScore}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-zinc-600">Soft Skills Score</span>
                        <span className="text-sm text-zinc-900">{candidate.softSkillsScore}%</span>
                      </div>
                      <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 rounded-full"
                          style={{ width: `${candidate.softSkillsScore}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-sm text-zinc-600 mb-2">Key Strengths</div>
                    <div className="flex flex-wrap gap-2">
                      {candidate.strengths.map((strength) => (
                        <span key={strength} className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded">
                          {strength}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Link
                    to={`/hr/campaigns/1/applicants/${candidate.id}`}
                    className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors text-center"
                  >
                    View Profile
                  </Link>
                  <button className="px-4 py-2 border border-zinc-300 text-zinc-700 text-sm rounded-lg hover:bg-zinc-50 transition-colors">
                    Send Email
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-zinc-200 flex items-center justify-between">
          <div className="text-sm text-zinc-600">Showing 4 of 18 qualified candidates</div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 border border-zinc-300 rounded-lg hover:bg-zinc-50 text-sm">
              Previous
            </button>
            <button className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-sm">1</button>
            <button className="px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 rounded-lg text-sm">2</button>
            <button className="px-3 py-1.5 border border-zinc-300 rounded-lg hover:bg-zinc-50 text-sm">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

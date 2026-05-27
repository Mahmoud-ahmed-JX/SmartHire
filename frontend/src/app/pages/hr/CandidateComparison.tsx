import { Link } from "react-router-dom";
import { ArrowLeft, Plus } from "lucide-react";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend } from "recharts";

const candidates = [
  {
    id: 1,
    name: "Sarah Johnson",
    overallScore: 92,
    technicalScore: 94,
    softSkillsScore: 88,
    experience: "6 years",
    color: "#3b82f6",
  },
  {
    id: 4,
    name: "David Kim",
    overallScore: 95,
    technicalScore: 96,
    softSkillsScore: 93,
    experience: "7 years",
    color: "#8b5cf6",
  },
  {
    id: 7,
    name: "Rachel Green",
    overallScore: 90,
    technicalScore: 89,
    softSkillsScore: 92,
    experience: "6 years",
    color: "#06b6d4",
  },
];

const comparisonData = [
  { skill: "React", candidate1: 95, candidate2: 96, candidate3: 85 },
  { skill: "TypeScript", candidate1: 90, candidate2: 95, candidate3: 88 },
  { skill: "CSS/Design", candidate1: 85, candidate2: 80, candidate3: 95 },
  { skill: "Problem Solving", candidate1: 92, candidate2: 98, candidate3: 90 },
  { skill: "Communication", candidate1: 88, candidate2: 93, candidate3: 92 },
  { skill: "Teamwork", candidate1: 90, candidate2: 90, candidate3: 95 },
];

export default function CandidateComparison() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <Link to="/hr/campaigns/1" className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Campaign
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl text-zinc-900">Candidate Comparison</h1>
            <p className="text-zinc-600 mt-1">Compare multiple candidates side by side</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors">
            <Plus className="w-4 h-4" />
            Add Candidate
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 mb-6">
        <div className="p-6">
          <h2 className="text-lg text-zinc-900 mb-6">Skills Comparison</h2>
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={comparisonData}>
              <PolarGrid stroke="#e4e4e7" />
              <PolarAngleAxis dataKey="skill" tick={{ fill: "#71717a", fontSize: 12 }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#71717a" }} />
              <Radar
                name="Sarah Johnson"
                dataKey="candidate1"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.2}
              />
              <Radar
                name="David Kim"
                dataKey="candidate2"
                stroke="#8b5cf6"
                fill="#8b5cf6"
                fillOpacity={0.2}
              />
              <Radar
                name="Rachel Green"
                dataKey="candidate3"
                stroke="#06b6d4"
                fill="#06b6d4"
                fillOpacity={0.2}
              />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-zinc-50">
            <tr>
              <th className="text-left px-6 py-4 text-sm text-zinc-600">Metric</th>
              {candidates.map((candidate) => (
                <th key={candidate.id} className="text-left px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: candidate.color }}
                    />
                    <div>
                      <div className="text-sm text-zinc-900">{candidate.name}</div>
                      <div className="text-xs text-zinc-600">{candidate.experience}</div>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            <tr>
              <td className="px-6 py-4 text-sm text-zinc-700">Overall Score</td>
              {candidates.map((candidate) => (
                <td key={candidate.id} className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl text-zinc-900">{candidate.overallScore}%</span>
                    {candidate.overallScore === Math.max(...candidates.map((c) => c.overallScore)) && (
                      <span className="px-2 py-0.5 bg-green-50 text-green-700 text-xs rounded">Highest</span>
                    )}
                  </div>
                </td>
              ))}
            </tr>

            <tr>
              <td className="px-6 py-4 text-sm text-zinc-700">Technical Score</td>
              {candidates.map((candidate) => (
                <td key={candidate.id} className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="text-lg text-zinc-900">{candidate.technicalScore}%</span>
                    <div className="w-24 h-2 bg-zinc-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full"
                        style={{ width: `${candidate.technicalScore}%` }}
                      />
                    </div>
                  </div>
                </td>
              ))}
            </tr>

            <tr>
              <td className="px-6 py-4 text-sm text-zinc-700">Soft Skills Score</td>
              {candidates.map((candidate) => (
                <td key={candidate.id} className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="text-lg text-zinc-900">{candidate.softSkillsScore}%</span>
                    <div className="w-24 h-2 bg-zinc-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full"
                        style={{ width: `${candidate.softSkillsScore}%` }}
                      />
                    </div>
                  </div>
                </td>
              ))}
            </tr>

            <tr>
              <td className="px-6 py-4 text-sm text-zinc-700">React & Components</td>
              <td className="px-6 py-4 text-sm text-zinc-900">18/20</td>
              <td className="px-6 py-4 text-sm text-zinc-900">19/20</td>
              <td className="px-6 py-4 text-sm text-zinc-900">16/20</td>
            </tr>

            <tr>
              <td className="px-6 py-4 text-sm text-zinc-700">TypeScript</td>
              <td className="px-6 py-4 text-sm text-zinc-900">18/20</td>
              <td className="px-6 py-4 text-sm text-zinc-900">19/20</td>
              <td className="px-6 py-4 text-sm text-zinc-900">17/20</td>
            </tr>

            <tr>
              <td className="px-6 py-4 text-sm text-zinc-700">State Management</td>
              <td className="px-6 py-4 text-sm text-zinc-900">17/20</td>
              <td className="px-6 py-4 text-sm text-zinc-900">16/20</td>
              <td className="px-6 py-4 text-sm text-zinc-900">18/20</td>
            </tr>

            <tr>
              <td className="px-6 py-4 text-sm text-zinc-700">Problem Solving</td>
              <td className="px-6 py-4 text-sm text-zinc-900">9/10</td>
              <td className="px-6 py-4 text-sm text-zinc-900">10/10</td>
              <td className="px-6 py-4 text-sm text-zinc-900">9/10</td>
            </tr>

            <tr>
              <td className="px-6 py-4 text-sm text-zinc-700">Communication</td>
              <td className="px-6 py-4 text-sm text-zinc-900">8/10</td>
              <td className="px-6 py-4 text-sm text-zinc-900">9/10</td>
              <td className="px-6 py-4 text-sm text-zinc-900">9/10</td>
            </tr>

            <tr>
              <td className="px-6 py-4 text-sm text-zinc-700">Assessment Time</td>
              <td className="px-6 py-4 text-sm text-zinc-900">42 min</td>
              <td className="px-6 py-4 text-sm text-zinc-900">38 min</td>
              <td className="px-6 py-4 text-sm text-zinc-900">45 min</td>
            </tr>

            <tr>
              <td className="px-6 py-4 text-sm text-zinc-700">Tab Switches</td>
              <td className="px-6 py-4">
                <span className="text-sm text-zinc-900">2</span>
                <span className="ml-2 px-2 py-0.5 bg-green-50 text-green-700 text-xs rounded">Good</span>
              </td>
              <td className="px-6 py-4">
                <span className="text-sm text-zinc-900">1</span>
                <span className="ml-2 px-2 py-0.5 bg-green-50 text-green-700 text-xs rounded">Excellent</span>
              </td>
              <td className="px-6 py-4">
                <span className="text-sm text-zinc-900">3</span>
                <span className="ml-2 px-2 py-0.5 bg-green-50 text-green-700 text-xs rounded">Good</span>
              </td>
            </tr>

            <tr>
              <td className="px-6 py-4 text-sm text-zinc-700">Answer Changes</td>
              <td className="px-6 py-4 text-sm text-zinc-900">12</td>
              <td className="px-6 py-4 text-sm text-zinc-900">8</td>
              <td className="px-6 py-4 text-sm text-zinc-900">15</td>
            </tr>

            <tr>
              <td className="px-6 py-4 text-sm text-zinc-700"></td>
              {candidates.map((candidate) => (
                <td key={candidate.id} className="px-6 py-4">
                  <Link
                    to={`/hr/campaigns/1/applicants/${candidate.id}`}
                    className="inline-block px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    View Full Profile
                  </Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

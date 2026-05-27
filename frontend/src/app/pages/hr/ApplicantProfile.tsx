import { Link } from "react-router-dom";
import { ArrowLeft, Download, Mail, Phone, MapPin, Briefcase, GraduationCap, FileText, AlertTriangle, CheckCircle2 } from "lucide-react";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from "recharts";

const skillsData = [
  { skill: "React", score: 95 },
  { skill: "TypeScript", score: 90 },
  { skill: "CSS", score: 85 },
  { skill: "Problem Solving", score: 92 },
  { skill: "Communication", score: 88 },
  { skill: "Teamwork", score: 90 },
];

export default function ApplicantProfile() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <Link to="/hr/campaigns/1/applicants" className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Applicants
        </Link>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-2xl text-white">SJ</span>
            </div>
            <div>
              <h1 className="text-2xl text-zinc-900">Sarah Johnson</h1>
              <p className="text-zinc-600 mt-1">Applied on April 10, 2026</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors">
              <Mail className="w-4 h-4" />
              Send Email
            </button>
            <button className="flex items-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors">
              <Download className="w-4 h-4" />
              Download CV
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Shortlist
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-6">Assessment Results</h2>
            <div className="grid grid-cols-3 gap-6 mb-6">
              <div className="text-center">
                <div className="text-4xl text-zinc-900 mb-2">92%</div>
                <div className="text-sm text-zinc-600">Overall Score</div>
                <span className="inline-block mt-2 px-2 py-1 bg-green-50 text-green-700 text-xs rounded">Qualified</span>
              </div>
              <div className="text-center">
                <div className="text-4xl text-zinc-900 mb-2">94%</div>
                <div className="text-sm text-zinc-600">Technical Score</div>
                <div className="mt-2 w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: "94%" }} />
                </div>
              </div>
              <div className="text-center">
                <div className="text-4xl text-zinc-900 mb-2">88%</div>
                <div className="text-sm text-zinc-600">Soft Skills Score</div>
                <div className="mt-2 w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-600 rounded-full" style={{ width: "88%" }} />
                </div>
              </div>
            </div>

            <div className="border-t border-zinc-200 pt-6">
              <h3 className="text-sm text-zinc-900 mb-4">Skills Breakdown</h3>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={skillsData}>
                  <PolarGrid stroke="#e4e4e7" />
                  <PolarAngleAxis dataKey="skill" tick={{ fill: "#71717a", fontSize: 12 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#71717a" }} />
                  <Radar name="Score" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-6">Assessment Performance</h2>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-zinc-700">React & Component Design</span>
                  <span className="text-sm text-zinc-900">18/20</span>
                </div>
                <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: "90%" }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-zinc-700">TypeScript & Type Safety</span>
                  <span className="text-sm text-zinc-900">19/20</span>
                </div>
                <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: "95%" }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-zinc-700">State Management</span>
                  <span className="text-sm text-zinc-900">17/20</span>
                </div>
                <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: "85%" }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-zinc-700">Problem Solving</span>
                  <span className="text-sm text-zinc-900">9/10</span>
                </div>
                <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: "90%" }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-zinc-700">Communication & Teamwork</span>
                  <span className="text-sm text-zinc-900">8/10</span>
                </div>
                <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-600 rounded-full" style={{ width: "80%" }} />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-6">Behavioral Insights</h2>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <div className="text-sm text-zinc-600 mb-2">Time Spent</div>
                <div className="text-2xl text-zinc-900">42 min</div>
                <div className="text-xs text-green-600 mt-1">Within expected range</div>
              </div>
              <div>
                <div className="text-sm text-zinc-600 mb-2">Answer Changes</div>
                <div className="text-2xl text-zinc-900">12</div>
                <div className="text-xs text-zinc-600 mt-1">Normal revision pattern</div>
              </div>
              <div>
                <div className="text-sm text-zinc-600 mb-2">Tab Switches</div>
                <div className="text-2xl text-zinc-900">2</div>
                <div className="text-xs text-amber-600 mt-1">Slightly elevated</div>
              </div>
              <div>
                <div className="text-sm text-zinc-600 mb-2">Focus Loss Events</div>
                <div className="text-2xl text-zinc-900">1</div>
                <div className="text-xs text-green-600 mt-1">Very good</div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-zinc-200">
              <div className="flex items-center gap-3 text-sm">
                <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                <span className="text-zinc-700">No integrity concerns detected</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Contact Information</h2>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-zinc-400 mt-0.5" />
                <div>
                  <div className="text-xs text-zinc-600">Email</div>
                  <div className="text-sm text-zinc-900">sarah.j@email.com</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-zinc-400 mt-0.5" />
                <div>
                  <div className="text-xs text-zinc-600">Phone</div>
                  <div className="text-sm text-zinc-900">+1 (555) 123-4567</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-zinc-400 mt-0.5" />
                <div>
                  <div className="text-xs text-zinc-600">Location</div>
                  <div className="text-sm text-zinc-900">San Francisco, CA</div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Experience</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Briefcase className="w-4 h-4 text-zinc-400 mt-1" />
                <div>
                  <div className="text-sm text-zinc-900">Senior Frontend Developer</div>
                  <div className="text-xs text-zinc-600">TechStart Inc. • 2022-Present</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Briefcase className="w-4 h-4 text-zinc-400 mt-1" />
                <div>
                  <div className="text-sm text-zinc-900">Frontend Developer</div>
                  <div className="text-xs text-zinc-600">DigitalCo • 2020-2022</div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Education</h2>
            <div className="flex items-start gap-3">
              <GraduationCap className="w-4 h-4 text-zinc-400 mt-1" />
              <div>
                <div className="text-sm text-zinc-900">B.S. Computer Science</div>
                <div className="text-xs text-zinc-600">Stanford University • 2016-2020</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Skills</h2>
            <div className="flex flex-wrap gap-2">
              <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">React</span>
              <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">TypeScript</span>
              <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">Next.js</span>
              <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">Node.js</span>
              <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">GraphQL</span>
              <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">Tailwind</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Documents</h2>
            <div className="space-y-2">
              <button className="flex items-center gap-3 w-full px-3 py-2 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors">
                <FileText className="w-4 h-4 text-zinc-400" />
                <div className="flex-1 text-left">
                  <div className="text-sm text-zinc-900">Resume.pdf</div>
                  <div className="text-xs text-zinc-600">245 KB</div>
                </div>
                <Download className="w-4 h-4 text-zinc-400" />
              </button>
              <button className="flex items-center gap-3 w-full px-3 py-2 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors">
                <FileText className="w-4 h-4 text-zinc-400" />
                <div className="flex-1 text-left">
                  <div className="text-sm text-zinc-900">CoverLetter.pdf</div>
                  <div className="text-xs text-zinc-600">128 KB</div>
                </div>
                <Download className="w-4 h-4 text-zinc-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

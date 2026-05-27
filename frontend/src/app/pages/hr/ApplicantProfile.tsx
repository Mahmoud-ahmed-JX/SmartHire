import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Download, Mail, MapPin, Briefcase, GraduationCap, FileText, CheckCircle2, AlertTriangle } from "lucide-react";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from "recharts";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";

interface ApplicantProfileDto {
  id: string;
  candidateId: string;
  candidateName: string;
  email: string;
  phone?: string;
  location?: string;
  appliedAt: string;
  status: string;
  overallScore?: number;
  technicalScore?: number;
  softSkillsScore?: number;
  professionalSummary?: string;
  skills?: { id: string; skillName: string; level?: string }[];
  experiences?: { title: string; company: string; period: string }[];
  educations?: { degree: string; institution: string; period: string }[];
  documents?: { id: string; originalFileName: string; downloadUrl: string }[];
  sectionResults?: { sectionName: string; score: number; maxScore: number; percentage: number }[];
  behavioralStats?: {
    timeSpentMinutes?: number;
    answerChanges?: number;
    tabSwitches?: number;
    focusLosses?: number;
    integrityStatus?: string;
  };
}

function initials(name: string): string {
  return name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
}

export default function ApplicantProfile() {
  const { id: campaignId = "", applicantId = "" } = useParams<{ id: string; applicantId: string }>();
  const { data, loading, error } = useApiData<ApplicantProfileDto>(ENDPOINTS.HR.APPLICANT(campaignId, applicantId));

  const skillsData = useMemo(() => {
    if (!data?.sectionResults || data.sectionResults.length === 0) return [];
    return data.sectionResults.map((s) => ({ skill: s.sectionName, score: Math.round(s.percentage) }));
  }, [data]);

  if (loading) return <div className="p-8 text-center text-sm text-zinc-500">Loading applicant…</div>;
  if (error) return <div className="p-8 text-center text-sm text-red-600">{error}</div>;
  if (!data) return <div className="p-8 text-center text-sm text-zinc-500">Applicant not found.</div>;

  const overall = Math.round(data.overallScore ?? 0);
  const technical = Math.round(data.technicalScore ?? 0);
  const soft = Math.round(data.softSkillsScore ?? 0);
  const isQualified = data.status === "Qualified" || data.status === "Shortlisted" || data.status === "Hired";

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <Link to={`/hr/campaigns/${campaignId}/applicants`} className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Applicants
        </Link>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-2xl text-white">{initials(data.candidateName)}</span>
            </div>
            <div>
              <h1 className="text-2xl text-zinc-900">{data.candidateName}</h1>
              <p className="text-zinc-600 mt-1">Applied on {data.appliedAt?.slice(0, 10)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a href={`mailto:${data.email}`} className="flex items-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors">
              <Mail className="w-4 h-4" />
              Send Email
            </a>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-6">Assessment Results</h2>
            <div className="grid grid-cols-3 gap-6 mb-6">
              <div className="text-center">
                <div className="text-4xl text-zinc-900 mb-2">{overall}%</div>
                <div className="text-sm text-zinc-600">Overall Score</div>
                <span className={`inline-block mt-2 px-2 py-1 text-xs rounded ${isQualified ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                  {data.status}
                </span>
              </div>
              <div className="text-center">
                <div className="text-4xl text-zinc-900 mb-2">{technical}%</div>
                <div className="text-sm text-zinc-600">Technical Score</div>
                <div className="mt-2 w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: `${technical}%` }} />
                </div>
              </div>
              <div className="text-center">
                <div className="text-4xl text-zinc-900 mb-2">{soft}%</div>
                <div className="text-sm text-zinc-600">Soft Skills Score</div>
                <div className="mt-2 w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${soft}%` }} />
                </div>
              </div>
            </div>

            {skillsData.length > 2 && (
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
            )}
          </div>

          {data.sectionResults && data.sectionResults.length > 0 && (
            <div className="bg-white p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-6">Assessment Performance</h2>
              <div className="space-y-4">
                {data.sectionResults.map((s) => (
                  <div key={s.sectionName}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-zinc-700">{s.sectionName}</span>
                      <span className="text-sm text-zinc-900">{Math.round(s.score)}/{Math.round(s.maxScore)}</span>
                    </div>
                    <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full" style={{ width: `${s.percentage}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.behavioralStats && (
            <div className="bg-white p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-6">Behavioral Insights</h2>
              <div className="grid grid-cols-2 gap-6">
                {data.behavioralStats.timeSpentMinutes !== undefined && (
                  <div>
                    <div className="text-sm text-zinc-600 mb-2">Time Spent</div>
                    <div className="text-2xl text-zinc-900">{data.behavioralStats.timeSpentMinutes} min</div>
                  </div>
                )}
                {data.behavioralStats.answerChanges !== undefined && (
                  <div>
                    <div className="text-sm text-zinc-600 mb-2">Answer Changes</div>
                    <div className="text-2xl text-zinc-900">{data.behavioralStats.answerChanges}</div>
                  </div>
                )}
                {data.behavioralStats.tabSwitches !== undefined && (
                  <div>
                    <div className="text-sm text-zinc-600 mb-2">Tab Switches</div>
                    <div className="text-2xl text-zinc-900">{data.behavioralStats.tabSwitches}</div>
                  </div>
                )}
                {data.behavioralStats.focusLosses !== undefined && (
                  <div>
                    <div className="text-sm text-zinc-600 mb-2">Focus Loss Events</div>
                    <div className="text-2xl text-zinc-900">{data.behavioralStats.focusLosses}</div>
                  </div>
                )}
              </div>

              {data.behavioralStats.integrityStatus && (
                <div className="mt-6 pt-6 border-t border-zinc-200">
                  <div className="flex items-center gap-3 text-sm">
                    {data.behavioralStats.integrityStatus === "Clean" ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                        <span className="text-zinc-700">No integrity concerns detected</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                        <span className="text-zinc-700">Integrity status: {data.behavioralStats.integrityStatus}</span>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Contact Information</h2>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-zinc-400 mt-0.5" />
                <div>
                  <div className="text-xs text-zinc-600">Email</div>
                  <div className="text-sm text-zinc-900 break-all">{data.email}</div>
                </div>
              </div>
              {data.location && (
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-zinc-400 mt-0.5" />
                  <div>
                    <div className="text-xs text-zinc-600">Location</div>
                    <div className="text-sm text-zinc-900">{data.location}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {data.professionalSummary && (
            <div className="bg-white p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-4">Professional Summary</h2>
              <p className="text-sm text-zinc-700">{data.professionalSummary}</p>
            </div>
          )}

          {data.experiences && data.experiences.length > 0 && (
            <div className="bg-white p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-4">Experience</h2>
              <div className="space-y-4">
                {data.experiences.map((e, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <Briefcase className="w-4 h-4 text-zinc-400 mt-1" />
                    <div>
                      <div className="text-sm text-zinc-900">{e.title}</div>
                      <div className="text-xs text-zinc-600">{e.company} • {e.period}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.educations && data.educations.length > 0 && (
            <div className="bg-white p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-4">Education</h2>
              <div className="space-y-3">
                {data.educations.map((e, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <GraduationCap className="w-4 h-4 text-zinc-400 mt-1" />
                    <div>
                      <div className="text-sm text-zinc-900">{e.degree}</div>
                      <div className="text-xs text-zinc-600">{e.institution} • {e.period}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.skills && data.skills.length > 0 && (
            <div className="bg-white p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-4">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {data.skills.map((s) => (
                  <span key={s.id} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">{s.skillName}</span>
                ))}
              </div>
            </div>
          )}

          {data.documents && data.documents.length > 0 && (
            <div className="bg-white p-6 rounded-xl border border-zinc-200">
              <h2 className="text-lg text-zinc-900 mb-4">Documents</h2>
              <div className="space-y-2">
                {data.documents.map((d) => (
                  <a key={d.id} href={d.downloadUrl} target="_blank" rel="noreferrer" className="flex items-center gap-3 w-full px-3 py-2 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors">
                    <FileText className="w-4 h-4 text-zinc-400" />
                    <div className="flex-1 text-left">
                      <div className="text-sm text-zinc-900">{d.originalFileName}</div>
                    </div>
                    <Download className="w-4 h-4 text-zinc-400" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

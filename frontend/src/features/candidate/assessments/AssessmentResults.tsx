import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, TrendingUp, Target, BookOpen, ArrowRight, XCircle, AlertTriangle } from "lucide-react";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from "recharts";
import { useApiData } from "../../../hooks/useApiData";
import { ENDPOINTS } from "../../../services/endpoints";
import type { AssessmentResult } from "../../../types";

export default function AssessmentResults() {
  const { id: attemptId = "" } = useParams<{ id: string }>();
  const { data, loading, error } = useApiData<AssessmentResult>(ENDPOINTS.CANDIDATE.ATTEMPT_RESULT(attemptId));

  const skillsData = useMemo(() => {
    if (!data?.sectionResults) return [];
    return data.sectionResults.map((s) => ({ skill: s.sectionName, score: Math.round(s.percentage) }));
  }, [data]);

  if (loading) return <div className="p-8 text-center text-sm text-zinc-500">Loading results…</div>;
  if (error) return <div className="p-8 text-center text-sm text-red-600">{error}</div>;
  if (!data) return <div className="p-8 text-center text-sm text-zinc-500">No results found.</div>;

  const overall = Math.round(data.percentage);
  const passed = data.passedThreshold;
  const banner = passed ? {
    icon: CheckCircle2,
    bg: "bg-green-100",
    iconColor: "text-green-600",
    title: "Assessment Complete!",
    sub: "Great job — you passed the threshold",
  } : {
    icon: AlertTriangle,
    bg: "bg-amber-100",
    iconColor: "text-amber-600",
    title: "Assessment Complete",
    sub: "Keep practicing to improve your score",
  };
  const BannerIcon = banner.icon;

  const integrityCls =
    data.integrityStatus === "Clean" ? "bg-green-50 text-green-700" :
    data.integrityStatus === "Critical" ? "bg-red-50 text-red-700" :
    "bg-amber-50 text-amber-700";

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8 text-center">
        <div className={`w-20 h-20 ${banner.bg} rounded-full flex items-center justify-center mx-auto mb-4`}>
          <BannerIcon className={`w-10 h-10 ${banner.iconColor}`} />
        </div>
        <h1 className="text-3xl text-zinc-900 mb-2">{banner.title}</h1>
        <p className="text-zinc-600">{banner.sub}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
            <Target className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-3xl sm:text-4xl text-zinc-900 mb-1">{overall}%</div>
          <div className="text-sm text-zinc-600">Overall Score</div>
          <span className={`inline-block mt-2 px-2 py-1 text-xs rounded ${passed ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
            {passed ? "Passed" : "Below threshold"}
          </span>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-4">
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <div className="text-3xl sm:text-4xl text-zinc-900 mb-1">{Math.round(data.technicalScore)}%</div>
          <div className="text-sm text-zinc-600">Technical Score</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
            <Target className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="text-3xl sm:text-4xl text-zinc-900 mb-1">{Math.round(data.softSkillsScore)}%</div>
          <div className="text-sm text-zinc-600">Soft Skills Score</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
            <CheckCircle2 className="w-5 h-5 text-purple-600" />
          </div>
          <div className="text-sm sm:text-base text-zinc-900 mb-1">{data.recommendationStatus}</div>
          <div className="text-sm text-zinc-600">Recommendation</div>
          <span className={`inline-block mt-2 px-2 py-1 text-xs rounded ${integrityCls}`}>
            Integrity: {data.integrityStatus}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-zinc-200">
          <h2 className="text-lg text-zinc-900 mb-6">Section Breakdown</h2>
          {data.sectionResults && data.sectionResults.length > 0 ? (
            <div className="space-y-4">
              {data.sectionResults.map((section) => (
                <div key={section.sectionName}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-zinc-700">{section.sectionName}</span>
                    <span className="text-sm text-zinc-900">{Math.round(section.score)}/{Math.round(section.maxScore)} ({Math.round(section.percentage)}%)</span>
                  </div>
                  <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${section.percentage >= 70 ? "bg-green-600" : section.percentage >= 50 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${section.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-zinc-500">No section breakdown available.</p>
          )}
        </div>

        {skillsData.length > 2 && (
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Skills Radar</h2>
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={skillsData}>
                <PolarGrid stroke="#e4e4e7" />
                <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11, fill: "#71717a" }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: "#a1a1aa" }} />
                <Radar dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl flex flex-col sm:flex-row items-start gap-4">
        <BookOpen className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
        <div className="flex-1">
          <h3 className="text-base text-blue-900 mb-1">Next steps</h3>
          <p className="text-sm text-blue-700 mb-3">
            Review your skill gaps and get personalized recommendations to improve.
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <Link to="/candidate/skill-gaps" className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
              View Skill Gaps
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/candidate/recommendations" className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-blue-300 text-blue-700 rounded-lg hover:bg-blue-100 text-sm">
              See Recommendations
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

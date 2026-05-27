import { Link } from "react-router-dom";
import { Building2, Target, ArrowRight } from "lucide-react";

export default function RoleSelection() {
  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-3xl text-zinc-900">Welcome to SmartHire</h1>
          <p className="text-zinc-600 mt-2">Choose how you want to use the platform</p>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <Link
            to="/hr"
            className="bg-white rounded-xl border-2 border-zinc-200 p-8 hover:border-blue-500 hover:shadow-lg transition-all group"
          >
            <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-xl text-zinc-900 mb-2">I'm a Company</h2>
            <p className="text-zinc-600 mb-6">
              Post jobs, create assessments, filter candidates, and make smarter hiring decisions with data-driven insights.
            </p>
            <div className="flex items-center gap-2 text-blue-600 group-hover:gap-3 transition-all">
              <span>Continue as HR</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>

          <Link
            to="/candidate"
            className="bg-white rounded-xl border-2 border-zinc-200 p-8 hover:border-indigo-500 hover:shadow-lg transition-all group"
          >
            <div className="w-16 h-16 bg-indigo-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Target className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-xl text-zinc-900 mb-2">I'm a Candidate</h2>
            <p className="text-zinc-600 mb-6">
              Browse jobs, practice assessments, discover skill gaps, and improve your readiness with personalized recommendations.
            </p>
            <div className="flex items-center gap-2 text-indigo-600 group-hover:gap-3 transition-all">
              <span>Continue as Candidate</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

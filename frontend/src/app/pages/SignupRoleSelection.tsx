import { Link, useNavigate } from "react-router-dom";
import { Users, Building2, ArrowRight } from "lucide-react";

export default function SignupRoleSelection() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-3xl text-zinc-900 mb-3">Join SmartHire</h1>
          <p className="text-lg text-zinc-600">Choose how you want to get started</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Candidate Card */}
          <button
            onClick={() => navigate("/signup/candidate")}
            className="bg-white rounded-2xl border-2 border-zinc-200 p-8 hover:border-blue-500 hover:shadow-xl transition-all group text-left"
          >
            <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors">
              <Users className="w-8 h-8 text-blue-600 group-hover:text-white transition-colors" />
            </div>
            <h2 className="text-2xl text-zinc-900 mb-3">I'm a Candidate</h2>
            <p className="text-zinc-600 mb-6">
              Find your dream job, take assessments, track applications, and get personalized recommendations.
            </p>
            <div className="flex items-center gap-2 text-blue-600 group-hover:gap-4 transition-all">
              <span>Get Started</span>
              <ArrowRight className="w-5 h-5" />
            </div>
          </button>

          {/* Company Card */}
          <button
            onClick={() => navigate("/signup/company")}
            className="bg-white rounded-2xl border-2 border-zinc-200 p-8 hover:border-indigo-500 hover:shadow-xl transition-all group text-left"
          >
            <div className="w-16 h-16 bg-indigo-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-indigo-600 transition-colors">
              <Building2 className="w-8 h-8 text-indigo-600 group-hover:text-white transition-colors" />
            </div>
            <h2 className="text-2xl text-zinc-900 mb-3">I'm a Company / HR</h2>
            <p className="text-zinc-600 mb-6">
              Post jobs, create assessments, manage candidates, and hire the best talent with AI-powered insights.
            </p>
            <div className="flex items-center gap-2 text-indigo-600 group-hover:gap-4 transition-all">
              <span>Get Started</span>
              <ArrowRight className="w-5 h-5" />
            </div>
          </button>
        </div>

        <div className="text-center mt-8 text-sm">
          <span className="text-zinc-600">Already have an account? </span>
          <Link to="/login" className="text-blue-600 hover:text-blue-700">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

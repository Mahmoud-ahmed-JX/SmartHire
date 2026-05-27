import { Link } from "react-router-dom";
import { Target, Users, TrendingUp, Shield, ArrowRight, CheckCircle2, Layout } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <header className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-b border-zinc-200 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <h1 className="text-lg sm:text-xl text-zinc-900">SmartHire</h1>
          <div className="flex items-center gap-2 sm:gap-4">
            <Link to="/features" className="text-sm text-zinc-700 hover:text-zinc-900 hidden sm:flex items-center gap-2">
              <Layout className="w-4 h-4" />
              <span className="hidden md:inline">View All Features</span>
              <span className="md:hidden">Features</span>
            </Link>
            <Link to="/login" className="text-sm text-zinc-700 hover:text-zinc-900">
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-3 sm:px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
            >
              <span className="hidden sm:inline">Get Started</span>
              <span className="sm:hidden">Start</span>
            </Link>
          </div>
        </div>
      </header>

      <section className="pt-24 sm:pt-32 pb-12 sm:pb-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl text-zinc-900 leading-tight">
              Smart Recruitment.
              <br />
              Smarter Candidates.
            </h2>
            <p className="text-base sm:text-lg text-zinc-600 mt-4 sm:mt-6 leading-relaxed">
              Dual-platform employment and assessment system. Help companies hire better candidates AND help candidates prepare for assessments and improve their skills.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 mt-6 sm:mt-8">
              <Link
                to="/features"
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                View All Features
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="px-6 py-3 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-center"
              >
                View Demo
              </Link>
            </div>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 sm:p-12 border border-blue-100">
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-2xl text-zinc-900">94%</div>
                  <div className="text-sm text-zinc-600">Match Accuracy</div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-2xl text-zinc-900">50k+</div>
                  <div className="text-sm text-zinc-600">Assessments Taken</div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-violet-600 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-2xl text-zinc-900">68%</div>
                  <div className="text-sm text-zinc-600">Faster Hiring</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-20 px-4 sm:px-6 bg-zinc-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-16">
            <h3 className="text-2xl sm:text-3xl text-zinc-900">Two Platforms. One Ecosystem.</h3>
            <p className="text-zinc-600 mt-3 sm:mt-4">
              SmartHire serves both sides of the hiring equation with purpose-built tools.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            <div className="bg-white p-8 rounded-xl border border-zinc-200">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mb-6">
                <Users className="w-6 h-6 text-white" />
              </div>
              <h4 className="text-xl text-zinc-900 mb-4">For Companies</h4>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="text-zinc-700">Custom role-based assessments with adaptive testing</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="text-zinc-700">Automatic candidate filtering and ranking</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="text-zinc-700">Behavioral analytics and integrity monitoring</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="text-zinc-700">Real-time hiring analytics dashboard</span>
                </li>
              </ul>
              <Link
                to="/register?role=hr"
                className="mt-6 inline-flex items-center gap-2 text-blue-600 hover:text-blue-700"
              >
                Learn more <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="bg-white p-8 rounded-xl border border-zinc-200">
              <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center mb-6">
                <Target className="w-6 h-6 text-white" />
              </div>
              <h4 className="text-xl text-zinc-900 mb-4">For Candidates</h4>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                  <span className="text-zinc-700">Practice mode to prepare without pressure</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                  <span className="text-zinc-700">Personalized readiness score and skill gap analysis</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                  <span className="text-zinc-700">Smart recommendations for improvement</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                  <span className="text-zinc-700">Track progress across multiple assessments</span>
                </li>
              </ul>
              <Link
                to="/register?role=candidate"
                className="mt-6 inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700"
              >
                Learn more <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-16">
            <h3 className="text-2xl sm:text-3xl text-zinc-900">Built for Modern Hiring</h3>
            <p className="text-zinc-600 mt-3 sm:mt-4">
              Advanced features that make recruitment smarter and candidate preparation more effective.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <div className="p-6">
              <Shield className="w-8 h-8 text-blue-600 mb-4" />
              <h4 className="text-lg text-zinc-900 mb-2">Anti-Cheating Controls</h4>
              <p className="text-zinc-600 text-sm">
                Tab-switch detection, randomization, and behavioral monitoring ensure assessment integrity.
              </p>
            </div>
            <div className="p-6">
              <Target className="w-8 h-8 text-blue-600 mb-4" />
              <h4 className="text-lg text-zinc-900 mb-2">Adaptive Testing</h4>
              <p className="text-zinc-600 text-sm">
                Dynamic difficulty adjustment based on candidate performance for more accurate evaluation.
              </p>
            </div>
            <div className="p-6">
              <TrendingUp className="w-8 h-8 text-blue-600 mb-4" />
              <h4 className="text-lg text-zinc-900 mb-2">Data-Driven Insights</h4>
              <p className="text-zinc-600 text-sm">
                Rich analytics on hiring trends, candidate performance, and assessment effectiveness.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-20 px-4 sm:px-6 bg-blue-600">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-2xl sm:text-3xl text-white">Ready to transform your hiring process?</h3>
          <p className="text-blue-100 mt-3 sm:mt-4 text-base sm:text-lg">
            Join thousands of companies and candidates using SmartHire.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 mt-6 sm:mt-8">
            <Link
              to="/register"
              className="px-6 py-3 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-center"
            >
              Get Started Free
            </Link>
            <Link
              to="/login"
              className="px-6 py-3 border border-blue-400 text-white rounded-lg hover:bg-blue-700 transition-colors text-center"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      <footer className="py-12 px-6 border-t border-zinc-200">
        <div className="max-w-7xl mx-auto text-center text-sm text-zinc-500">
          <p>&copy; 2026 SmartHire. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
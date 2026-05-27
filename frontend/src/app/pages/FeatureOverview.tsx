import { Link } from "react-router-dom";
import {
  Home, Users, Briefcase, Building2, BarChart3, Settings,
  FileText, Target, TrendingUp, AlertTriangle, Award,
  GraduationCap, BookOpen, Activity, History, Compass, Map, ShieldCheck
} from "lucide-react";

const hrFeatures = [
  { name: "HR Dashboard", path: "/hr", description: "Overview of all hiring campaigns and key recruitment metrics", icon: Home },
  { name: "Company Profile", path: "/hr/company", description: "Manage company information and employer branding", icon: Building2 },
  { name: "Job Posting & Campaigns", path: "/hr/campaigns", description: "Create and manage hiring campaigns for specific roles", icon: Briefcase },
  { name: "Create Campaign", path: "/hr/campaigns/create", description: "Publish new hiring opportunities with requirements and deadlines", icon: FileText },
  { name: "Campaign Details", path: "/hr/campaigns/1", description: "View campaign overview, link assessments, and manage applicants", icon: Target },
  { name: "Assessments Library", path: "/hr/assessments", description: "Professional assessment library with templates and quick-create options", icon: BookOpen },
  { name: "Assessment Builder", path: "/hr/assessments/create", description: "Streamlined 4-step wizard with question bank integration and smart presets", icon: Settings },
  { name: "Question Bank", path: "/hr/questions", description: "Enterprise-grade question management with bulk actions, tags, and rich editor", icon: FileText },
  { name: "Rule-Based Filtering (Thresholds)", path: "/hr/campaigns/1/thresholds", description: "Define automatic pass/fail rules and scoring criteria", icon: TrendingUp },
  { name: "Applicants Pipeline", path: "/hr/campaigns/1/applicants", description: "Review structured applicant profiles through hiring stages", icon: Users },
  { name: "Applicant Profile", path: "/hr/campaigns/1/applicants/1", description: "Detailed candidate profile with CV, skills, and assessment results", icon: Users },
  { name: "Automatic Ranking & Shortlist", path: "/hr/campaigns/1/shortlist", description: "AI-ranked candidates sorted by overall assessment score", icon: Award },
  { name: "Candidate Comparison", path: "/hr/campaigns/1/compare", description: "Side-by-side comparison of top candidates", icon: Activity },
  { name: "Advanced Analytics", path: "/hr/analytics", description: "Hiring trends, assessment effectiveness, and performance insights", icon: BarChart3 },
  { name: "Behavioral Flags", path: "/hr/behavioral-flags", description: "Anti-cheating detection and behavioral monitoring", icon: AlertTriangle },
  { name: "Anti-Cheat Config", path: "/hr/anti-cheat", description: "Configure anti-cheating settings and integrity monitoring", icon: ShieldCheck },
];

const candidateFeatures = [
  { name: "Candidate Dashboard", path: "/candidate", description: "Personalized dashboard with readiness score and recommendations", icon: Home },
  { name: "Applicant Profile", path: "/candidate/profile", description: "Professional profile with CV, education, skills, and contact info", icon: Users },
  { name: "Browse Jobs", path: "/candidate/jobs", description: "Browse available hiring campaigns and opportunities", icon: Briefcase },
  { name: "Job Details", path: "/candidate/jobs/1", description: "View role requirements, description, and deadline", icon: FileText },
  { name: "Application Flow", path: "/candidate/jobs/1/apply", description: "Submit application for a specific campaign", icon: Target },
  { name: "Practice Assessment Mode", path: "/candidate/practice", description: "Take practice tests to prepare without applying to real campaigns", icon: BookOpen },
  { name: "Technical & Soft Skills Exam", path: "/candidate/assessment/1", description: "Complete adaptive assessment with technical and soft skills sections", icon: Settings },
  { name: "Assessment Results & Feedback", path: "/candidate/results/1", description: "View detailed results with section-based scoring", icon: Award },
  { name: "Readiness Score", path: "/candidate/readiness", description: "Overall job readiness evaluation based on practice performance", icon: TrendingUp },
  { name: "Skill Gap Analysis", path: "/candidate/skill-gaps", description: "Identify weak areas and receive improvement suggestions", icon: Activity },
  { name: "Smart Recommendations", path: "/candidate/recommendations", description: "Personalized job matches and learning resources", icon: Compass },
  { name: "Progress History", path: "/candidate/progress", description: "Track improvement across multiple practice assessments", icon: History },
  { name: "Settings", path: "/candidate/settings", description: "Account preferences and notification settings", icon: Settings },
];

const authPages = [
  { name: "Landing Page", path: "/", description: "Main landing page with product overview", icon: Home },
  { name: "Login", path: "/login", description: "User authentication", icon: Users },
  { name: "Register", path: "/register", description: "New user registration", icon: Users },
  { name: "Role Selection", path: "/role-selection", description: "Choose between HR and Candidate portals", icon: Compass },
];

export default function FeatureOverview() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 bg-blue-600 text-white px-3 sm:px-4 py-2 rounded-full mb-4 text-sm">
            <GraduationCap className="w-4 sm:w-5 h-4 sm:h-5" />
            <span className="text-xs sm:text-sm">Graduation Project Prototype</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl text-zinc-900 mb-3">SmartHire Platform Overview</h1>
          <p className="text-base sm:text-lg text-zinc-600 max-w-3xl mx-auto mb-2 px-4">
            Dual-platform employment and assessment system serving both HR/companies and candidates/job seekers
          </p>
          <p className="text-sm text-zinc-500 max-w-3xl mx-auto mb-6">
            A hiring system for companies + A preparation system for candidates
          </p>
          <Link
            to="/navigation-guide"
            className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-colors"
          >
            <Map className="w-4 h-4" />
            View Navigation Guide
          </Link>
        </div>

        {/* Core Concept */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-4 sm:p-6 lg:p-8 mb-8 sm:mb-12">
          <h2 className="text-xl sm:text-2xl text-zinc-900 text-center mb-4 sm:mb-6">Core Concept</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            <div className="lg:border-r border-zinc-200 lg:pr-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="text-lg text-zinc-900">HR / Company Side</h3>
              </div>
              <p className="text-sm text-zinc-600 mb-4">
                Helps companies manage recruitment in a structured way through hiring campaigns, custom assessments, 
                filtering rules, and performance analytics.
              </p>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5" />
                  <span className="text-sm text-zinc-700">Create hiring campaigns</span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5" />
                  <span className="text-sm text-zinc-700">Design custom assessments</span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5" />
                  <span className="text-sm text-zinc-700">Define filtering rules</span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5" />
                  <span className="text-sm text-zinc-700">Analyze candidate performance</span>
                </div>
              </div>
            </div>
            <div className="lg:pl-8 pt-6 lg:pt-0 border-t lg:border-t-0 border-zinc-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-purple-600" />
                </div>
                <h3 className="text-lg text-zinc-900">Candidate Side</h3>
              </div>
              <p className="text-sm text-zinc-600 mb-4">
                Helps candidates prepare and improve through practice assessments, readiness scores, 
                skill gap analysis, and personalized recommendations.
              </p>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-600 mt-1.5" />
                  <span className="text-sm text-zinc-700">Create professional profiles</span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-600 mt-1.5" />
                  <span className="text-sm text-zinc-700">Take practice assessments</span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-600 mt-1.5" />
                  <span className="text-sm text-zinc-700">Get readiness score</span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-600 mt-1.5" />
                  <span className="text-sm text-zinc-700">Receive skill gap analysis</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8 sm:mb-12">
          <div className="bg-white p-6 rounded-xl border border-zinc-200 text-center">
            <div className="text-3xl text-blue-600 mb-2">34</div>
            <div className="text-sm text-zinc-600">Total Pages</div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-zinc-200 text-center">
            <div className="text-3xl text-green-600 mb-2">16</div>
            <div className="text-sm text-zinc-600">HR Features</div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-zinc-200 text-center">
            <div className="text-3xl text-purple-600 mb-2">13</div>
            <div className="text-sm text-zinc-600">Candidate Features</div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-zinc-200 text-center">
            <div className="text-3xl text-amber-600 mb-2">5</div>
            <div className="text-sm text-zinc-600">Auth & Landing</div>
          </div>
        </div>

        {/* Authentication & Landing Pages */}
        <div className="mb-8 sm:mb-12">
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <Home className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl text-zinc-900">Authentication & Landing</h2>
              <p className="text-xs sm:text-sm text-zinc-600">Public pages and user onboarding</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {authPages.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link
                  key={feature.path}
                  to={feature.path}
                  className="bg-white p-5 rounded-xl border border-zinc-200 hover:border-amber-300 hover:shadow-md transition-all group"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center group-hover:bg-amber-100 transition-colors">
                      <Icon className="w-5 h-5 text-amber-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm text-zinc-900 mb-1 group-hover:text-amber-600 transition-colors">
                        {feature.name}
                      </h3>
                      <p className="text-xs text-zinc-600">{feature.description}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* HR Portal Features */}
        <div className="mb-8 sm:mb-12">
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl text-zinc-900">HR Portal Features</h2>
              <p className="text-xs sm:text-sm text-zinc-600">Recruitment, assessment building, and candidate management</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {hrFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link
                  key={feature.path}
                  to={feature.path}
                  className="bg-white p-5 rounded-xl border border-zinc-200 hover:border-blue-300 hover:shadow-md transition-all group"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                      <Icon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm text-zinc-900 mb-1 group-hover:text-blue-600 transition-colors">
                        {feature.name}
                      </h3>
                      <p className="text-xs text-zinc-600">{feature.description}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Candidate Portal Features */}
        <div className="mb-8 sm:mb-12">
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl text-zinc-900">Candidate Portal Features</h2>
              <p className="text-xs sm:text-sm text-zinc-600">Job search, assessments, skill development, and progress tracking</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {candidateFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link
                  key={feature.path}
                  to={feature.path}
                  className="bg-white p-5 rounded-xl border border-zinc-200 hover:border-purple-300 hover:shadow-md transition-all group"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center group-hover:bg-purple-100 transition-colors">
                      <Icon className="w-5 h-5 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm text-zinc-900 mb-1 group-hover:text-purple-600 transition-colors">
                        {feature.name}
                      </h3>
                      <p className="text-xs text-zinc-600">{feature.description}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Key Features Highlight */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 rounded-2xl text-white">
          <h2 className="text-2xl mb-2">Main Features of SmartHire</h2>
          <p className="text-sm opacity-80 mb-6">What makes this platform different from typical job posting or testing platforms</p>
          <div className="grid grid-cols-3 gap-6">
            <div>
              <h3 className="opacity-90 mb-3">HR / Company Features</h3>
              <ul className="text-sm space-y-2 opacity-80">
                <li>• <strong>Job Posting:</strong> Create hiring campaigns with structured workflows</li>
                <li>• <strong>Custom Tests:</strong> Build role-specific assessments</li>
                <li>• <strong>Technical Exams:</strong> Measure job-related technical knowledge</li>
                <li>• <strong>Soft Skills Tests:</strong> Evaluate communication and workplace behavior</li>
                <li>• <strong>Adaptive Testing:</strong> Dynamic difficulty based on performance</li>
                <li>• <strong>Rule-Based Filtering:</strong> Automatic pass/fail thresholds</li>
                <li>• <strong>Automatic Ranking:</strong> AI-powered candidate shortlisting</li>
                <li>• <strong>Applicant Profiles:</strong> Standardized candidate data</li>
              </ul>
            </div>
            <div>
              <h3 className="opacity-90 mb-3">Candidate Features</h3>
              <ul className="text-sm space-y-2 opacity-80">
                <li>• <strong>Practice Assessment Mode:</strong> Prepare without real applications</li>
                <li>• <strong>Readiness Score:</strong> Know your job preparedness</li>
                <li>• <strong>Skill Gap Analysis:</strong> Identify areas for improvement</li>
                <li>• <strong>Smart Recommendations:</strong> Personalized guidance</li>
                <li>• <strong>Progress Tracking:</strong> Monitor improvement over time</li>
                <li>• <strong>Professional Profiles:</strong> Structured CV and credentials</li>
              </ul>
            </div>
            <div>
              <h3 className="opacity-90 mb-3">Technical Implementation</h3>
              <ul className="text-sm space-y-2 opacity-80">
                <li>• <strong>Frontend:</strong> React 19 + TypeScript</li>
                <li>• <strong>Routing:</strong> React Router v7 (Data mode)</li>
                <li>• <strong>Styling:</strong> Tailwind CSS v4</li>
                <li>• <strong>Charts:</strong> Recharts for analytics</li>
                <li>• <strong>Backend Ready:</strong> Designed for ASP.NET Core integration</li>
                <li>• <strong>UI Components:</strong> Custom component library</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
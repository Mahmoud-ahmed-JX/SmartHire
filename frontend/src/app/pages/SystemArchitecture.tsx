import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft, Database, Server, Layers, Code2, Globe, Shield,
  ArrowRight, GitBranch, Box, Cpu, Zap, CheckCircle, ExternalLink
} from "lucide-react";

const tabs = ["Architecture", "Entities & ERD", "API Endpoints", "Database Schema", "Tech Stack"];

// ──────────── DATA ────────────

const onionLayers = [
  {
    name: "API Layer",
    subtitle: "ASP.NET Core Web API",
    color: "blue",
    description: "Entry point for all HTTP requests. Handles routing, authentication (JWT), input validation (FluentValidation), and response formatting.",
    components: ["Controllers", "Middleware", "DTOs (Request/Response)", "JWT Authentication", "FluentValidation", "CORS Policy"],
  },
  {
    name: "Application Layer",
    subtitle: "Use Cases & Services",
    color: "indigo",
    description: "Orchestrates business logic. Each use case (e.g., SubmitAssessment, RankCandidates) lives here. Depends only on domain abstractions.",
    components: ["Use Case Handlers", "Application Services", "Command/Query (CQRS)", "DTOs (Application)", "Interfaces for Infra", "AutoMapper Profiles"],
  },
  {
    name: "Domain Layer",
    subtitle: "Core Business Entities & Rules",
    color: "purple",
    description: "The heart of the system. Contains business entities, value objects, domain events, and business rules. No dependencies on outer layers.",
    components: ["Entities (Campaign, Assessment…)", "Value Objects (Score, Threshold)", "Domain Events", "Repository Interfaces", "Business Rules", "Domain Services"],
  },
  {
    name: "Infrastructure Layer",
    subtitle: "Persistence & External Services",
    color: "emerald",
    description: "Implements the interfaces defined in the domain. Handles database access via EF Core, email services, file storage, and third-party APIs.",
    components: ["EF Core DbContext", "Repository Implementations", "SQL Server (Code First)", "Email Service", "File Storage (Blob)", "SignalR Hubs"],
  },
];

const entities = [
  {
    name: "User",
    color: "blue",
    type: "Base Entity",
    fields: [
      { name: "Id", type: "Guid", pk: true },
      { name: "Email", type: "string" },
      { name: "PasswordHash", type: "string" },
      { name: "Role", type: "UserRole (enum)" },
      { name: "CreatedAt", type: "DateTime" },
      { name: "IsActive", type: "bool" },
    ],
    relations: ["HR extends User", "Candidate extends User"],
  },
  {
    name: "Company",
    color: "indigo",
    type: "HR Entity",
    fields: [
      { name: "Id", type: "Guid", pk: true },
      { name: "Name", type: "string" },
      { name: "Industry", type: "string" },
      { name: "LogoUrl", type: "string?" },
      { name: "HRUserId", type: "Guid (FK)" },
    ],
    relations: ["Has many Campaigns"],
  },
  {
    name: "Campaign",
    color: "violet",
    type: "HR Entity",
    fields: [
      { name: "Id", type: "Guid", pk: true },
      { name: "Title", type: "string" },
      { name: "Description", type: "string" },
      { name: "CompanyId", type: "Guid (FK)" },
      { name: "Status", type: "CampaignStatus (enum)" },
      { name: "Deadline", type: "DateTime" },
      { name: "RequiredSkills", type: "List<SkillTag>" },
    ],
    relations: ["Has one Assessment", "Has many Applications"],
  },
  {
    name: "Assessment",
    color: "purple",
    type: "Core Entity",
    fields: [
      { name: "Id", type: "Guid", pk: true },
      { name: "CampaignId", type: "Guid (FK)" },
      { name: "IsAdaptive", type: "bool" },
      { name: "RandomizeQuestions", type: "bool" },
      { name: "TimeLimitMinutes", type: "int" },
      { name: "AntiCheatingEnabled", type: "bool" },
    ],
    relations: ["Has many Sections", "Has Threshold Rules"],
  },
  {
    name: "Section",
    color: "pink",
    type: "Assessment Entity",
    fields: [
      { name: "Id", type: "Guid", pk: true },
      { name: "AssessmentId", type: "Guid (FK)" },
      { name: "Title", type: "string" },
      { name: "Type", type: "SectionType (enum)" },
      { name: "WeightPercentage", type: "decimal" },
      { name: "PassThreshold", type: "decimal" },
    ],
    relations: ["Has many Questions"],
  },
  {
    name: "Question",
    color: "rose",
    type: "Assessment Entity",
    fields: [
      { name: "Id", type: "Guid", pk: true },
      { name: "SectionId", type: "Guid (FK)" },
      { name: "Text", type: "string" },
      { name: "Type", type: "QuestionType (enum)" },
      { name: "Difficulty", type: "DifficultyLevel (enum)" },
      { name: "Points", type: "int" },
    ],
    relations: ["Has many Options"],
  },
  {
    name: "Application",
    color: "amber",
    type: "Core Entity",
    fields: [
      { name: "Id", type: "Guid", pk: true },
      { name: "CandidateId", type: "Guid (FK)" },
      { name: "CampaignId", type: "Guid (FK)" },
      { name: "Status", type: "ApplicationStatus (enum)" },
      { name: "AppliedAt", type: "DateTime" },
      { name: "FinalScore", type: "decimal?" },
    ],
    relations: ["Has one AssessmentSubmission"],
  },
  {
    name: "AssessmentSubmission",
    color: "orange",
    type: "Core Entity",
    fields: [
      { name: "Id", type: "Guid", pk: true },
      { name: "ApplicationId", type: "Guid (FK)" },
      { name: "StartedAt", type: "DateTime" },
      { name: "SubmittedAt", type: "DateTime?" },
      { name: "TabSwitches", type: "int" },
      { name: "FocusLossCount", type: "int" },
      { name: "AnswerChanges", type: "int" },
      { name: "IntegrityScore", type: "decimal" },
    ],
    relations: ["Has many CandidateResponses", "Has SectionResults"],
  },
  {
    name: "ThresholdRule",
    color: "teal",
    type: "HR Entity",
    fields: [
      { name: "Id", type: "Guid", pk: true },
      { name: "AssessmentId", type: "Guid (FK)" },
      { name: "SectionId", type: "Guid? (FK)" },
      { name: "RuleType", type: "ThresholdType (enum)" },
      { name: "MinScore", type: "decimal" },
      { name: "IsKnockout", type: "bool" },
    ],
    relations: ["Belongs to Assessment"],
  },
  {
    name: "CandidateSkillProfile",
    color: "cyan",
    type: "Candidate Entity",
    fields: [
      { name: "Id", type: "Guid", pk: true },
      { name: "CandidateId", type: "Guid (FK)" },
      { name: "SkillTag", type: "string" },
      { name: "CurrentScore", type: "decimal" },
      { name: "TargetScore", type: "decimal" },
      { name: "LastUpdated", type: "DateTime" },
    ],
    relations: ["Belongs to Candidate", "Drives Recommendations"],
  },
];

const apiGroups = [
  {
    group: "Authentication",
    color: "zinc",
    endpoints: [
      { method: "POST", path: "/api/auth/register", desc: "Register new user (HR or Candidate)", auth: false },
      { method: "POST", path: "/api/auth/login", desc: "Login and receive JWT access + refresh tokens", auth: false },
      { method: "POST", path: "/api/auth/refresh", desc: "Refresh expired JWT access token", auth: false },
      { method: "POST", path: "/api/auth/logout", desc: "Invalidate refresh token", auth: true },
    ],
  },
  {
    group: "HR – Campaigns",
    color: "blue",
    endpoints: [
      { method: "GET", path: "/api/campaigns", desc: "List all campaigns for authenticated HR company", auth: true, role: "HR" },
      { method: "POST", path: "/api/campaigns", desc: "Create a new hiring campaign", auth: true, role: "HR" },
      { method: "GET", path: "/api/campaigns/{id}", desc: "Get campaign details, stats, and applicant count", auth: true, role: "HR" },
      { method: "PUT", path: "/api/campaigns/{id}", desc: "Update campaign info, status, or deadline", auth: true, role: "HR" },
      { method: "DELETE", path: "/api/campaigns/{id}", desc: "Archive/delete a campaign", auth: true, role: "HR" },
    ],
  },
  {
    group: "HR – Assessment Builder",
    color: "indigo",
    endpoints: [
      { method: "GET", path: "/api/campaigns/{id}/assessment", desc: "Get assessment structure and settings", auth: true, role: "HR" },
      { method: "POST", path: "/api/campaigns/{id}/assessment/sections", desc: "Add a new section to the assessment", auth: true, role: "HR" },
      { method: "PUT", path: "/api/campaigns/{id}/assessment/sections/{sId}", desc: "Update section settings and weight", auth: true, role: "HR" },
      { method: "POST", path: "/api/campaigns/{id}/assessment/sections/{sId}/questions", desc: "Add question to a section", auth: true, role: "HR" },
      { method: "PUT", path: "/api/campaigns/{id}/thresholds", desc: "Set/update rule-based threshold rules", auth: true, role: "HR" },
    ],
  },
  {
    group: "HR – Applicants & Ranking",
    color: "violet",
    endpoints: [
      { method: "GET", path: "/api/campaigns/{id}/applicants", desc: "Get paginated list of applicants with scores and status", auth: true, role: "HR" },
      { method: "GET", path: "/api/campaigns/{id}/applicants/{aId}", desc: "Full applicant profile with results and behavioral data", auth: true, role: "HR" },
      { method: "GET", path: "/api/campaigns/{id}/shortlist", desc: "Auto-ranked shortlist of qualified candidates", auth: true, role: "HR" },
      { method: "GET", path: "/api/campaigns/{id}/compare?ids=a,b,c", desc: "Side-by-side comparison of selected candidates", auth: true, role: "HR" },
      { method: "PATCH", path: "/api/campaigns/{id}/applicants/{aId}/status", desc: "Update applicant status (qualified/rejected/hired)", auth: true, role: "HR" },
    ],
  },
  {
    group: "HR – Analytics",
    color: "emerald",
    endpoints: [
      { method: "GET", path: "/api/analytics/overview", desc: "Company-wide KPIs: total applicants, qualified, hired, avg score", auth: true, role: "HR" },
      { method: "GET", path: "/api/analytics/campaigns/{id}", desc: "Campaign-specific analytics: score distribution, pass rates, funnel", auth: true, role: "HR" },
      { method: "GET", path: "/api/analytics/behavioral-flags", desc: "All candidates with integrity flags and behavioral metrics", auth: true, role: "HR" },
      { method: "GET", path: "/api/analytics/section-performance/{id}", desc: "Average scores and pass rates per assessment section", auth: true, role: "HR" },
    ],
  },
  {
    group: "Candidate – Jobs",
    color: "amber",
    endpoints: [
      { method: "GET", path: "/api/jobs", desc: "Browse active campaigns (with filters: role, location, skill)", auth: true, role: "Candidate" },
      { method: "GET", path: "/api/jobs/{id}", desc: "Get job details, requirements, and assessment preview", auth: true, role: "Candidate" },
      { method: "POST", path: "/api/jobs/{id}/apply", desc: "Submit application for a campaign", auth: true, role: "Candidate" },
    ],
  },
  {
    group: "Candidate – Assessment",
    color: "orange",
    endpoints: [
      { method: "POST", path: "/api/assessments/{id}/start", desc: "Start assessment session, receive question set", auth: true, role: "Candidate" },
      { method: "POST", path: "/api/assessments/{submissionId}/submit", desc: "Submit completed assessment answers", auth: true, role: "Candidate" },
      { method: "GET", path: "/api/assessments/{submissionId}/results", desc: "Get detailed results with section scores and feedback", auth: true, role: "Candidate" },
      { method: "POST", path: "/api/practice/start", desc: "Start a practice assessment (not linked to any campaign)", auth: true, role: "Candidate" },
      { method: "POST", path: "/api/assessments/{submissionId}/behavioral-event", desc: "Log a behavioral event (tab switch, focus loss)", auth: true, role: "Candidate" },
    ],
  },
  {
    group: "Candidate – Profile & Development",
    color: "teal",
    endpoints: [
      { method: "GET", path: "/api/candidate/readiness", desc: "Get overall readiness score and breakdown by category", auth: true, role: "Candidate" },
      { method: "GET", path: "/api/candidate/skill-gaps", desc: "Identified skill gaps with priority, gap size, and resources", auth: true, role: "Candidate" },
      { method: "GET", path: "/api/candidate/recommendations", desc: "Personalized job matches and learning resource suggestions", auth: true, role: "Candidate" },
      { method: "GET", path: "/api/candidate/progress", desc: "Historical progress across all practice and real assessments", auth: true, role: "Candidate" },
    ],
  },
];

const methodColors: Record<string, string> = {
  GET: "bg-green-100 text-green-700",
  POST: "bg-blue-100 text-blue-700",
  PUT: "bg-amber-100 text-amber-700",
  PATCH: "bg-orange-100 text-orange-700",
  DELETE: "bg-red-100 text-red-700",
};

const techStack = [
  {
    layer: "Frontend",
    icon: Globe,
    color: "blue",
    items: [
      { name: "React 19", desc: "UI library with functional components and hooks" },
      { name: "TypeScript", desc: "Strong typing for safety and maintainability" },
      { name: "React Router v7", desc: "Data mode routing with nested layouts" },
      { name: "Tailwind CSS v4", desc: "Utility-first CSS for rapid styling" },
      { name: "Recharts", desc: "Composable chart library built on D3" },
      { name: "Vite", desc: "Ultra-fast dev server and bundler" },
    ],
  },
  {
    layer: "Backend",
    icon: Server,
    color: "indigo",
    items: [
      { name: "ASP.NET Core 8", desc: "High-performance REST API framework" },
      { name: "C# 12", desc: "Strongly-typed server-side language" },
      { name: "Onion Architecture", desc: "Domain-centric layered architecture" },
      { name: "CQRS Pattern", desc: "Command/Query separation for clean logic" },
      { name: "FluentValidation", desc: "Model validation in the Application layer" },
      { name: "AutoMapper", desc: "Object-to-object mapping (Entity ↔ DTO)" },
    ],
  },
  {
    layer: "Database",
    icon: Database,
    color: "emerald",
    items: [
      { name: "SQL Server", desc: "Production-grade relational database" },
      { name: "Entity Framework Core", desc: "ORM with Code First migrations" },
      { name: "Repository Pattern", desc: "Abstract data access from domain" },
      { name: "Unit of Work", desc: "Coordinate multiple repository transactions" },
      { name: "Eager Loading", desc: "Navigation property loading with .Include()" },
      { name: "Indexed Queries", desc: "Optimized indexes on FK and query fields" },
    ],
  },
  {
    layer: "Security & Auth",
    icon: Shield,
    color: "red",
    items: [
      { name: "JWT Bearer Tokens", desc: "Stateless authentication with short-lived tokens" },
      { name: "Refresh Tokens", desc: "Long-lived tokens stored in DB for re-auth" },
      { name: "Role-Based Auth", desc: "HR and Candidate roles enforced per endpoint" },
      { name: "BCrypt Hashing", desc: "Secure password hashing with salt" },
      { name: "Anti-Cheating Engine", desc: "Tab switch, focus loss, timing analysis" },
      { name: "Rate Limiting", desc: "Prevent brute force and abuse" },
    ],
  },
];

const enums = [
  { name: "UserRole", values: ["HR", "Candidate", "Admin"] },
  { name: "CampaignStatus", values: ["Draft", "Active", "Closed", "Archived"] },
  { name: "ApplicationStatus", values: ["Pending", "UnderReview", "Qualified", "Rejected", "Hired"] },
  { name: "SectionType", values: ["Technical", "SoftSkills", "Situational", "CodingChallenge"] },
  { name: "QuestionType", values: ["MultipleChoice", "TrueFalse", "OpenText", "CodingTask"] },
  { name: "DifficultyLevel", values: ["Easy", "Medium", "Hard"] },
  { name: "ThresholdType", values: ["OverallScore", "SectionScore", "SoftSkillsMinimum", "TechnicalMinimum"] },
];

export default function SystemArchitecture() {
  const [activeTab, setActiveTab] = useState("Architecture");
  const [expandedEntity, setExpandedEntity] = useState<string | null>(null);
  const [expandedGroup, setExpandedGroup] = useState<string | null>("Authentication");

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link to="/features" className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 text-sm">
            <ArrowLeft className="w-4 h-4" />
            Back to Feature Overview
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200 p-8 mb-6">
          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Layers className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl text-zinc-900 mb-1">System Architecture</h1>
              <p className="text-zinc-600">
                Technical documentation for SmartHire — React Frontend + ASP.NET Core Backend with Onion Architecture, SQL Server, and EF Core.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {[
              { label: "React 19 + TypeScript", color: "bg-blue-100 text-blue-700" },
              { label: "ASP.NET Core 8", color: "bg-indigo-100 text-indigo-700" },
              { label: "SQL Server + EF Core", color: "bg-emerald-100 text-emerald-700" },
              { label: "Onion Architecture", color: "bg-purple-100 text-purple-700" },
              { label: "JWT Auth", color: "bg-red-100 text-red-700" },
              { label: "CQRS Pattern", color: "bg-amber-100 text-amber-700" },
            ].map((badge) => (
              <span key={badge.label} className={`px-3 py-1 text-xs rounded-full ${badge.color}`}>{badge.label}</span>
            ))}
          </div>
        </div>

        {/* Tab Nav */}
        <div className="flex items-center gap-1 mb-6 bg-white rounded-xl border border-zinc-200 p-1.5">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 px-4 py-2.5 text-sm rounded-lg transition-colors ${
                activeTab === tab
                  ? "bg-blue-600 text-white"
                  : "text-zinc-600 hover:bg-zinc-100"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* ── ARCHITECTURE TAB ── */}
        {activeTab === "Architecture" && (
          <div className="space-y-6">
            {/* Onion Architecture */}
            <div className="bg-white rounded-2xl border border-zinc-200 p-8">
              <h2 className="text-xl text-zinc-900 mb-2">Onion Architecture Layers</h2>
              <p className="text-sm text-zinc-600 mb-6">
                SmartHire's backend follows Onion Architecture — dependencies point inward only. The Domain layer has zero external dependencies.
              </p>
              <div className="space-y-3">
                {onionLayers.map((layer, i) => (
                  <div key={layer.name} className={`relative border-2 rounded-xl p-5 ${
                    i === 0 ? "border-blue-300 bg-blue-50" :
                    i === 1 ? "border-indigo-300 bg-indigo-50" :
                    i === 2 ? "border-purple-300 bg-purple-50" :
                    "border-emerald-300 bg-emerald-50"
                  }`}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <span className="text-xs text-zinc-500 mr-2">Layer {i + 1}</span>
                        <span className={`text-base ${
                          i === 0 ? "text-blue-900" : i === 1 ? "text-indigo-900" : i === 2 ? "text-purple-900" : "text-emerald-900"
                        }`}>{layer.name}</span>
                        <span className="text-xs text-zinc-500 ml-2">— {layer.subtitle}</span>
                      </div>
                      {i === 2 && (
                        <span className="px-2 py-0.5 bg-purple-200 text-purple-800 text-xs rounded">Core — No dependencies</span>
                      )}
                    </div>
                    <p className={`text-sm mb-3 ${
                      i === 0 ? "text-blue-700" : i === 1 ? "text-indigo-700" : i === 2 ? "text-purple-700" : "text-emerald-700"
                    }`}>{layer.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {layer.components.map((comp) => (
                        <span key={comp} className={`px-2.5 py-1 text-xs rounded-full ${
                          i === 0 ? "bg-blue-200 text-blue-800" :
                          i === 1 ? "bg-indigo-200 text-indigo-800" :
                          i === 2 ? "bg-purple-200 text-purple-800" :
                          "bg-emerald-200 text-emerald-800"
                        }`}>{comp}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* System Flow */}
            <div className="bg-white rounded-2xl border border-zinc-200 p-8">
              <h2 className="text-xl text-zinc-900 mb-6">System Request Flow</h2>
              <div className="grid grid-cols-7 items-center gap-2">
                {[
                  { label: "React Client", sub: "HTTP Request", color: "bg-blue-100 border-blue-300 text-blue-900" },
                  { arrow: true },
                  { label: "API Controller", sub: "Route + Auth", color: "bg-indigo-100 border-indigo-300 text-indigo-900" },
                  { arrow: true },
                  { label: "Application Service", sub: "Use Case Logic", color: "bg-purple-100 border-purple-300 text-purple-900" },
                  { arrow: true },
                  { label: "Domain Entities", sub: "Business Rules", color: "bg-violet-100 border-violet-300 text-violet-900" },
                ].map((item, i) => {
                  if ("arrow" in item) {
                    return <ArrowRight key={i} className="w-5 h-5 text-zinc-400 mx-auto" />;
                  }
                  return (
                    <div key={i} className={`border-2 rounded-xl p-4 text-center ${item.color}`}>
                      <div className="text-sm">{item.label}</div>
                      <div className="text-xs opacity-70 mt-1">{item.sub}</div>
                    </div>
                  );
                })}
              </div>
              <div className="grid grid-cols-7 items-center gap-2 mt-2">
                {[
                  { label: "JSON Response", sub: "Formatted DTO", color: "bg-blue-100 border-blue-300 text-blue-900" },
                  { arrow: true, flip: true },
                  { label: "FluentValidation + Mapper", sub: "Validated + Mapped", color: "bg-amber-100 border-amber-300 text-amber-900" },
                  { arrow: true, flip: true },
                  { label: "EF Core Repository", sub: "DB Queries", color: "bg-emerald-100 border-emerald-300 text-emerald-900" },
                  { arrow: true, flip: true },
                  { label: "SQL Server", sub: "Persisted Data", color: "bg-zinc-100 border-zinc-300 text-zinc-900" },
                ].map((item, i) => {
                  if ("arrow" in item) {
                    return <ArrowLeft key={i} className="w-5 h-5 text-zinc-400 mx-auto" />;
                  }
                  return (
                    <div key={i} className={`border-2 rounded-xl p-4 text-center ${item.color}`}>
                      <div className="text-sm">{item.label}</div>
                      <div className="text-xs opacity-70 mt-1">{item.sub}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Key Design Decisions */}
            <div className="bg-white rounded-2xl border border-zinc-200 p-8">
              <h2 className="text-xl text-zinc-900 mb-6">Key Design Decisions</h2>
              <div className="grid grid-cols-3 gap-5">
                {[
                  { title: "CQRS Pattern", icon: GitBranch, color: "blue", desc: "Commands (write) and Queries (read) are separated. This allows independent optimization of read/write paths and keeps handlers small and focused." },
                  { title: "Repository + Unit of Work", icon: Database, color: "emerald", desc: "Abstract EF Core behind repository interfaces. Unit of Work coordinates multiple repositories in a single transaction to maintain data consistency." },
                  { title: "Adaptive Testing Engine", icon: Cpu, color: "purple", desc: "A domain service evaluates candidate answers in real-time and selects next question difficulty from the question bank based on correct/incorrect rate." },
                  { title: "Anti-Cheating Engine", icon: Shield, color: "red", desc: "A dedicated behavioral tracking service aggregates tab switches, focus loss events, copy-paste signals, and answer timing to compute an IntegrityScore." },
                  { title: "Auto-Ranking Algorithm", icon: Zap, color: "amber", desc: "After submission, a domain service evaluates section scores against threshold rules, computes a weighted FinalScore, and applies knockout filters automatically." },
                  { title: "Skill Gap Analysis", icon: Box, color: "indigo", desc: "After each practice assessment, a background service compares section scores against industry benchmarks and updates the CandidateSkillProfile table." },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="p-5 border border-zinc-200 rounded-xl">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 bg-${item.color}-100`}>
                        <Icon className={`w-5 h-5 text-${item.color}-600`} />
                      </div>
                      <h3 className="text-sm text-zinc-900 mb-2">{item.title}</h3>
                      <p className="text-xs text-zinc-600 leading-relaxed">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── ENTITIES & ERD TAB ── */}
        {activeTab === "Entities & ERD" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-zinc-200 p-6">
              <h2 className="text-xl text-zinc-900 mb-2">Entity Relationship Overview</h2>
              <p className="text-sm text-zinc-600 mb-6">
                Core entities and their relationships. Click any entity card to expand field details.
              </p>

              {/* Relationship Map */}
              <div className="bg-zinc-50 rounded-xl border border-zinc-200 p-6 mb-6">
                <div className="grid grid-cols-5 gap-3 text-center text-xs">
                  <div className="col-start-3 bg-blue-100 border border-blue-300 rounded-lg p-3 text-blue-900">
                    <div className="text-sm mb-0.5">User</div>
                    <div className="text-zinc-500">Base entity</div>
                  </div>
                </div>
                <div className="flex justify-center gap-16 my-2">
                  <ArrowLeft className="w-4 h-4 text-zinc-400 rotate-[225deg]" />
                  <ArrowRight className="w-4 h-4 text-zinc-400 rotate-45" />
                </div>
                <div className="grid grid-cols-5 gap-3 text-center text-xs">
                  <div className="col-start-2 bg-indigo-100 border border-indigo-300 rounded-lg p-3 text-indigo-900">
                    <div className="text-sm mb-0.5">Company</div>
                    <div className="text-zinc-500">↓ has Campaigns</div>
                  </div>
                  <div className="col-start-4 bg-cyan-100 border border-cyan-300 rounded-lg p-3 text-cyan-900">
                    <div className="text-sm mb-0.5">Candidate</div>
                    <div className="text-zinc-500">↓ submits Applications</div>
                  </div>
                </div>
                <div className="flex justify-around my-2 px-24">
                  <div className="w-px h-6 bg-zinc-300" />
                  <div className="w-px h-6 bg-zinc-300" />
                </div>
                <div className="grid grid-cols-5 gap-3 text-center text-xs">
                  <div className="col-start-2 bg-violet-100 border border-violet-300 rounded-lg p-3 text-violet-900">
                    <div className="text-sm mb-0.5">Campaign</div>
                    <div className="text-zinc-500">↓ has Assessment</div>
                  </div>
                  <div className="col-start-3 bg-amber-100 border border-amber-300 rounded-lg p-3 text-amber-900">
                    <div className="text-sm mb-0.5">Application</div>
                    <div className="text-zinc-500">→ links both</div>
                  </div>
                  <div className="col-start-4 bg-orange-100 border border-orange-300 rounded-lg p-3 text-orange-900">
                    <div className="text-sm mb-0.5">Submission</div>
                    <div className="text-zinc-500">↓ has Responses</div>
                  </div>
                </div>
                <div className="flex justify-start my-2 px-[calc(40%-1rem)]">
                  <div className="w-px h-6 bg-zinc-300" />
                </div>
                <div className="grid grid-cols-5 gap-3 text-center text-xs">
                  <div className="col-start-2 bg-purple-100 border border-purple-300 rounded-lg p-3 text-purple-900">
                    <div className="text-sm mb-0.5">Assessment</div>
                    <div className="text-zinc-500">→ has Sections</div>
                  </div>
                  <div className="col-start-3 bg-teal-100 border border-teal-300 rounded-lg p-3 text-teal-900">
                    <div className="text-sm mb-0.5">ThresholdRule</div>
                    <div className="text-zinc-500">auto-filters</div>
                  </div>
                </div>
              </div>

              {/* Entity Cards */}
              <div className="grid grid-cols-2 gap-4">
                {entities.map((entity) => (
                  <div key={entity.name} className="border border-zinc-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setExpandedEntity(expandedEntity === entity.name ? null : entity.name)}
                      className="w-full flex items-center justify-between p-4 hover:bg-zinc-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full bg-${entity.color}-500`} />
                        <span className="text-sm text-zinc-900">{entity.name}</span>
                        <span className="text-xs text-zinc-500">{entity.type}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-zinc-500">{entity.fields.length} fields</span>
                        <span className="text-zinc-400">{expandedEntity === entity.name ? "▲" : "▼"}</span>
                      </div>
                    </button>
                    {expandedEntity === entity.name && (
                      <div className="border-t border-zinc-200 p-4 bg-zinc-50">
                        <div className="space-y-1.5 mb-3">
                          {entity.fields.map((field) => (
                            <div key={field.name} className="flex items-center gap-3 text-xs">
                              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${field.pk ? "bg-amber-500" : "bg-zinc-300"}`} />
                              <span className="text-zinc-900 w-36">{field.name}</span>
                              <span className="text-zinc-500">{field.type}</span>
                              {field.pk && <span className="px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded text-xs">PK</span>}
                            </div>
                          ))}
                        </div>
                        <div className="pt-2 border-t border-zinc-200">
                          {entity.relations.map((rel) => (
                            <div key={rel} className="text-xs text-blue-600 flex items-center gap-1">
                              <ArrowRight className="w-3 h-3" />
                              {rel}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Enums */}
            <div className="bg-white rounded-2xl border border-zinc-200 p-6">
              <h2 className="text-xl text-zinc-900 mb-5">Enumerations</h2>
              <div className="grid grid-cols-3 gap-4">
                {enums.map((e) => (
                  <div key={e.name} className="border border-zinc-200 rounded-xl p-4">
                    <div className="text-sm text-zinc-900 mb-2">{e.name}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {e.values.map((v) => (
                        <span key={v} className="px-2 py-0.5 bg-zinc-100 text-zinc-700 text-xs rounded">{v}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── API ENDPOINTS TAB ── */}
        {activeTab === "API Endpoints" && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-zinc-200 p-6">
              <h2 className="text-xl text-zinc-900 mb-2">REST API Reference</h2>
              <p className="text-sm text-zinc-600 mb-4">
                Base URL: <code className="px-2 py-0.5 bg-zinc-100 rounded text-zinc-800 text-xs">https://api.smarthire.io/api</code>
                &nbsp; | &nbsp;
                All authenticated endpoints require <code className="px-2 py-0.5 bg-zinc-100 rounded text-zinc-800 text-xs">Authorization: Bearer &lt;token&gt;</code>
              </p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(methodColors).map(([method, cls]) => (
                  <span key={method} className={`px-3 py-1 text-xs rounded ${cls}`}>{method}</span>
                ))}
              </div>
            </div>

            {apiGroups.map((group) => (
              <div key={group.group} className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
                <button
                  onClick={() => setExpandedGroup(expandedGroup === group.group ? null : group.group)}
                  className="w-full flex items-center justify-between p-5 hover:bg-zinc-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-base text-zinc-900">{group.group}</span>
                    <span className="text-xs text-zinc-500">{group.endpoints.length} endpoints</span>
                  </div>
                  <span className="text-zinc-400">{expandedGroup === group.group ? "▲" : "▼"}</span>
                </button>
                {expandedGroup === group.group && (
                  <div className="border-t border-zinc-200 divide-y divide-zinc-100">
                    {group.endpoints.map((ep, i) => (
                      <div key={i} className="px-5 py-4 hover:bg-zinc-50 transition-colors">
                        <div className="flex items-start gap-4">
                          <span className={`px-2.5 py-1 text-xs rounded flex-shrink-0 w-16 text-center ${methodColors[ep.method]}`}>
                            {ep.method}
                          </span>
                          <div className="flex-1">
                            <code className="text-sm text-zinc-800 bg-zinc-100 px-2 py-0.5 rounded">
                              {ep.path}
                            </code>
                            <p className="text-sm text-zinc-600 mt-1">{ep.desc}</p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {ep.auth && (
                              <span className="px-2 py-0.5 text-xs bg-red-50 text-red-700 rounded">Auth Required</span>
                            )}
                            {"role" in ep && ep.role && (
                              <span className={`px-2 py-0.5 text-xs rounded ${
                                ep.role === "HR" ? "bg-blue-50 text-blue-700" : "bg-purple-50 text-purple-700"
                              }`}>{ep.role} only</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── DATABASE SCHEMA TAB ── */}
        {activeTab === "Database Schema" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-zinc-200 p-6">
              <h2 className="text-xl text-zinc-900 mb-2">Database Design Principles</h2>
              <div className="grid grid-cols-3 gap-5 mt-5">
                {[
                  { title: "Code First Approach", desc: "Entities are defined in C# as POCOs. EF Core generates and manages migration scripts to evolve the schema over time.", icon: Code2 },
                  { title: "Normalized Schema", desc: "3NF normalization minimizes redundancy. Lookup data (skills, tags) is stored in dedicated tables with FK references.", icon: Database },
                  { title: "Soft Deletes", desc: "Entities are not physically deleted. IsDeleted / IsArchived flags preserve data integrity and audit trail.", icon: Shield },
                  { title: "Audit Columns", desc: "Every table has CreatedAt, UpdatedAt, CreatedByUserId. Tracked by interceptors in EF Core.", icon: CheckCircle },
                  { title: "Indexed Foreign Keys", desc: "All FK columns are indexed. Compound indexes on frequently-queried combinations (CampaignId + Status).", icon: Zap },
                  { title: "Optimistic Concurrency", desc: "RowVersion / Timestamp columns enable optimistic locking for concurrent user operations.", icon: GitBranch },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="p-4 border border-zinc-200 rounded-xl">
                      <div className="w-8 h-8 bg-zinc-100 rounded-lg flex items-center justify-center mb-3">
                        <Icon className="w-4 h-4 text-zinc-600" />
                      </div>
                      <h3 className="text-sm text-zinc-900 mb-1">{item.title}</h3>
                      <p className="text-xs text-zinc-600 leading-relaxed">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200 p-6">
              <h2 className="text-xl text-zinc-900 mb-5">Key Tables & Columns</h2>
              <div className="space-y-4">
                {[
                  {
                    table: "Users",
                    columns: "Id (PK), Email (UNIQUE INDEX), PasswordHash, Role (TINYINT), CreatedAt, IsActive, IsDeleted",
                  },
                  {
                    table: "Campaigns",
                    columns: "Id (PK), CompanyId (FK, INDEX), Title, Description, Status (INDEX), Deadline, CreatedAt, IsActive",
                  },
                  {
                    table: "Assessments",
                    columns: "Id (PK), CampaignId (FK, UNIQUE), IsAdaptive, RandomizeQuestions, TimeLimitMinutes, AntiCheatingEnabled",
                  },
                  {
                    table: "Sections",
                    columns: "Id (PK), AssessmentId (FK, INDEX), Title, Type, WeightPercentage, PassThreshold, OrderIndex",
                  },
                  {
                    table: "Questions",
                    columns: "Id (PK), SectionId (FK, INDEX), Text, Type, Difficulty, Points, IsActive",
                  },
                  {
                    table: "Options",
                    columns: "Id (PK), QuestionId (FK, INDEX), Text, IsCorrect, OrderIndex",
                  },
                  {
                    table: "Applications",
                    columns: "Id (PK), CandidateId (FK), CampaignId (FK), Status (INDEX), AppliedAt, FinalScore, IsDisqualified",
                  },
                  {
                    table: "AssessmentSubmissions",
                    columns: "Id (PK), ApplicationId (FK, UNIQUE), StartedAt, SubmittedAt, TabSwitches, FocusLossCount, AnswerChanges, IntegrityScore",
                  },
                  {
                    table: "CandidateResponses",
                    columns: "Id (PK), SubmissionId (FK), QuestionId (FK), SelectedOptionId, TimeSpentSeconds, WasChanged",
                  },
                  {
                    table: "SectionResults",
                    columns: "Id (PK), SubmissionId (FK), SectionId (FK), Score, Passed",
                  },
                  {
                    table: "ThresholdRules",
                    columns: "Id (PK), AssessmentId (FK), SectionId (FK, nullable), RuleType, MinScore, IsKnockout",
                  },
                  {
                    table: "CandidateSkillProfiles",
                    columns: "Id (PK), CandidateId (FK, INDEX), SkillTag, CurrentScore, TargetScore, LastUpdated",
                  },
                ].map((t) => (
                  <div key={t.table} className="p-4 bg-zinc-50 rounded-lg border border-zinc-200">
                    <div className="text-sm text-zinc-900 mb-1">{t.table}</div>
                    <div className="text-xs text-zinc-500 font-mono leading-relaxed">{t.columns}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── TECH STACK TAB ── */}
        {activeTab === "Tech Stack" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              {techStack.map((layer) => {
                const Icon = layer.icon;
                return (
                  <div key={layer.layer} className="bg-white rounded-2xl border border-zinc-200 p-6">
                    <div className="flex items-center gap-3 mb-5">
                      <div className={`w-10 h-10 bg-${layer.color}-100 rounded-xl flex items-center justify-center`}>
                        <Icon className={`w-5 h-5 text-${layer.color}-600`} />
                      </div>
                      <h2 className="text-lg text-zinc-900">{layer.layer}</h2>
                    </div>
                    <div className="space-y-3">
                      {layer.items.map((item) => (
                        <div key={item.name} className="flex items-start gap-3 py-2 border-b border-zinc-100 last:border-0">
                          <CheckCircle className={`w-4 h-4 text-${layer.color}-500 mt-0.5 flex-shrink-0`} />
                          <div>
                            <div className="text-sm text-zinc-900">{item.name}</div>
                            <div className="text-xs text-zinc-500 mt-0.5">{item.desc}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Implementation Roadmap */}
            <div className="bg-white rounded-2xl border border-zinc-200 p-6">
              <h2 className="text-xl text-zinc-900 mb-5">Suggested Implementation Order</h2>
              <div className="space-y-3">
                {[
                  { phase: "Phase 1", title: "Foundation", desc: "Solution structure, Onion layers, EF Core setup, SQL Server, base entities (User, Company, Campaign), JWT auth, migrations", weeks: "Weeks 1–2", color: "blue" },
                  { phase: "Phase 2", title: "Assessment System", desc: "Assessment, Section, Question entities + builder API. CRUD for campaigns. Assessment Builder UI integration.", weeks: "Weeks 3–4", color: "indigo" },
                  { phase: "Phase 3", title: "Candidate Flow", desc: "Application submission, assessment taking, response storage, anti-cheating behavioral logging, and submission scoring engine.", weeks: "Weeks 5–6", color: "purple" },
                  { phase: "Phase 4", title: "Filtering & Ranking", desc: "ThresholdRule engine, automatic pass/fail evaluation, candidate ranking by weighted final score, shortlist generation.", weeks: "Weeks 7–8", color: "violet" },
                  { phase: "Phase 5", title: "Candidate Intelligence", desc: "Skill gap analysis engine, readiness score calculation, smart recommendations service, practice mode differentiation.", weeks: "Weeks 9–10", color: "emerald" },
                  { phase: "Phase 6", title: "Analytics & Polish", desc: "Hiring analytics dashboard APIs, behavioral flag review, adaptive testing engine, frontend integration, testing, deployment.", weeks: "Weeks 11–12", color: "amber" },
                ].map((p) => (
                  <div key={p.phase} className={`flex gap-4 p-4 bg-${p.color}-50 border border-${p.color}-200 rounded-xl`}>
                    <div className={`flex-shrink-0 w-24 text-center`}>
                      <div className={`text-xs text-${p.color}-600 mb-1`}>{p.phase}</div>
                      <div className={`text-xs text-${p.color}-500`}>{p.weeks}</div>
                    </div>
                    <div>
                      <div className={`text-sm text-${p.color}-900 mb-1`}>{p.title}</div>
                      <p className={`text-xs text-${p.color}-700`}>{p.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

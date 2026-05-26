/**
 * router.tsx
 *
 * All routes in one place.
 * Every /candidate and /hr route is wrapped in <ProtectedRoute>.
 * Every auth page is wrapped in <RedirectIfAuthenticated>.
 *
 * Pages use React.lazy so each page only loads when visited.
 */

import { createBrowserRouter } from "react-router-dom";
import { lazy, Suspense, type ComponentType } from "react";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { RedirectIfAuthenticated } from "../components/RedirectIfAuthenticated";

// ─── Lazy loader helper ───────────────────────────────────────

function Page(factory: () => Promise<{ default: ComponentType }>) {
  const Lazy = lazy(factory);
  return (
    <Suspense fallback={<div style={{ padding: "2rem", textAlign: "center" }}>Loading…</div>}>
      <Lazy />
    </Suspense>
  );
}

// ─── Layouts ──────────────────────────────────────────────────

const PublicLayout       = lazy(() => import("../app/layouts/PublicLayout"));
const CandidateLayout    = lazy(() => import("../app/layouts/CandidateLayout"));
const HRLayout           = lazy(() => import("../app/layouts/HRLayout"));
const AdminLayout        = lazy(() => import("../app/layouts/AdminLayout"));

// ─── Public pages ─────────────────────────────────────────────

const LandingPage        = () => Page(() => import("../features/landing/LandingPage"));
const LoginPage          = () => Page(() => import("../features/auth/pages/LoginPage"));
const SignupRoleSelection= () => Page(() => import("../features/auth/pages/SignupRoleSelection"));
const CandidateSignup    = () => Page(() => import("../features/auth/pages/CandidateSignup"));
const CompanySignup      = () => Page(() => import("../features/auth/pages/CompanySignup"));
const ForgotPassword     = () => Page(() => import("../features/auth/pages/ForgotPassword"));
const ResetPassword      = () => Page(() => import("../features/auth/pages/ResetPassword"));

// ─── Candidate pages ──────────────────────────────────────────

const CandidateDashboard = () => Page(() => import("../features/candidate/dashboard/CandidateDashboard"));
const CandidateProfile   = () => Page(() => import("../features/candidate/profile/CandidateProfile"));
const JobsList           = () => Page(() => import("../features/candidate/jobs/JobsList"));
const SavedJobs          = () => Page(() => import("../features/candidate/jobs/SavedJobs"));
const JobDetails         = () => Page(() => import("../features/candidate/jobs/JobDetails"));
const ApplicationFlow    = () => Page(() => import("../features/candidate/jobs/ApplicationFlow"));
const MyApplications     = () => Page(() => import("../features/candidate/applications/MyApplications"));
const TakeAssessment     = () => Page(() => import("../features/candidate/assessments/TakeAssessment"));
const AssessmentResults  = () => Page(() => import("../features/candidate/assessments/AssessmentResults"));
const PracticeMode       = () => Page(() => import("../features/candidate/practice/PracticeMode"));
const ReadinessScore     = () => Page(() => import("../features/candidate/readiness/ReadinessScore"));
const SkillGapAnalysis   = () => Page(() => import("../features/candidate/skill-gaps/SkillGapAnalysis"));
const Recommendations    = () => Page(() => import("../features/candidate/recommendations/Recommendations"));
const ProgressHistory    = () => Page(() => import("../features/candidate/progress/ProgressHistory"));
const CandidateSettings  = () => Page(() => import("../features/candidate/settings/CandidateSettings"));

// ─── HR pages ─────────────────────────────────────────────────

const HRDashboard        = () => Page(() => import("../features/hr/dashboard/HRDashboard"));
const CompanyProfile     = () => Page(() => import("../features/hr/company/CompanyProfile"));
const CampaignsList      = () => Page(() => import("../features/hr/campaigns/CampaignsList"));
const CreateCampaign     = () => Page(() => import("../features/hr/campaigns/CreateCampaign"));
const CampaignDetails    = () => Page(() => import("../features/hr/campaigns/CampaignDetails"));
const ApplicantsPipeline = () => Page(() => import("../features/hr/applicants/ApplicantsPipeline"));
const ApplicantProfile   = () => Page(() => import("../features/hr/applicants/ApplicantProfile"));
const AssessmentsList    = () => Page(() => import("../features/hr/assessments/AssessmentsList"));
const AssessmentBuilder  = () => Page(() => import("../features/hr/assessments/AssessmentBuilder"));
const ThresholdRules     = () => Page(() => import("../features/hr/campaigns/ThresholdRules"));
const RankedShortlist    = () => Page(() => import("../features/hr/campaigns/RankedShortlist"));
const CandidateComparison= () => Page(() => import("../features/hr/campaigns/CandidateComparison"));
const HRAnalytics        = () => Page(() => import("../features/hr/analytics/HRAnalytics"));
const BehavioralAnalytics= () => Page(() => import("../features/hr/behavioral/BehavioralAnalytics"));
const BehavioralFlags    = () => Page(() => import("../features/hr/behavioral-flags/BehavioralFlags"));
const AntiCheatConfig    = () => Page(() => import("../features/hr/anti-cheat/AntiCheatConfig"));
const NotificationCenter = () => Page(() => import("../features/hr/notifications/NotificationCenter"));
const HRSettings         = () => Page(() => import("../features/hr/settings/HRSettings"));

// ─── 404 ──────────────────────────────────────────────────────

const CandidateNotifications = () => Page(() => import("../features/candidate/notifications/CandidateNotifications"));
const AssessmentPreview      = () => Page(() => import("../features/hr/assessments/AssessmentPreview"));
const NotFoundPage           = () => Page(() => import("../components/NotFoundPage"));
const ForbiddenPage      = () => Page(() => import("../components/ForbiddenPage"));
const AdminDashboard           = () => Page(() => import("../features/admin/AdminDashboard"));
const AdminPracticeAssessments = () => Page(() => import("../features/admin/practice/AdminPracticeAssessments"));

// ─────────────────────────────────────────────────────────────

export const router = createBrowserRouter([

  // ── Public ────────────────────────────────────────────────
  {
    path: "/",
    element: (
      <Suspense fallback={null}>
        <PublicLayout />
      </Suspense>
    ),
    children: [
      { index: true,                element: <LandingPage /> },
    ],
  },

  // Auth pages — bounce logged-in users to their dashboard
  {
    element: <RedirectIfAuthenticated />,
    children: [
      { path: "/login",              element: <LoginPage /> },
      { path: "/register",           element: <SignupRoleSelection /> },
      { path: "/signup/candidate",   element: <CandidateSignup /> },
      { path: "/signup/company",     element: <CompanySignup /> },
      { path: "/forgot-password",    element: <ForgotPassword /> },
      { path: "/reset-password",     element: <ResetPassword /> },
    ],
  },

  // ── Candidate (Candidate role only) ───────────────────────
  {
    element: <ProtectedRoute allowedRoles={["Candidate"]} />,
    children: [
      {
        path: "/candidate",
        element: (
          <Suspense fallback={null}>
            <CandidateLayout />
          </Suspense>
        ),
        children: [
          { index: true,                           element: <CandidateDashboard /> },
          { path: "profile",                       element: <CandidateProfile /> },
          { path: "jobs",                          element: <JobsList /> },
          { path: "jobs/saved",                    element: <SavedJobs /> },
          { path: "jobs/:id",                      element: <JobDetails /> },
          { path: "jobs/:id/apply",                element: <ApplicationFlow /> },
          { path: "applications",                  element: <MyApplications /> },
          { path: "results/:attemptId",            element: <AssessmentResults /> },
          { path: "practice",                      element: <PracticeMode /> },
          { path: "readiness",                     element: <ReadinessScore /> },
          { path: "skill-gaps",                    element: <SkillGapAnalysis /> },
          { path: "recommendations",               element: <Recommendations /> },
          { path: "progress",                      element: <ProgressHistory /> },
          { path: "notifications",                 element: <CandidateNotifications /> },
          { path: "settings",                      element: <CandidateSettings /> },
        ],
      },
      // Assessment — fullscreen, no sidebar layout
      { path: "candidate/assessment/:id",          element: <TakeAssessment /> },
    ],
  },

  // ── HR (HR role only) ─────────────────────────────────────
  {
    element: <ProtectedRoute allowedRoles={["HR"]} />,
    children: [
      {
        path: "/hr",
        element: (
          <Suspense fallback={null}>
            <HRLayout />
          </Suspense>
        ),
        children: [
          { index: true,                              element: <HRDashboard /> },
          { path: "company",                          element: <CompanyProfile /> },
          { path: "campaigns",                        element: <CampaignsList /> },
          { path: "campaigns/create",                 element: <CreateCampaign /> },
          { path: "campaigns/:id/edit",               element: <CreateCampaign /> },
          { path: "campaigns/:id",                    element: <CampaignDetails /> },
          { path: "campaigns/:id/applicants",         element: <ApplicantsPipeline /> },
          { path: "campaigns/:id/applicants/:aId",    element: <ApplicantProfile /> },
          { path: "campaigns/:id/threshold-rules",    element: <ThresholdRules /> },
          { path: "campaigns/:id/ranked-shortlist",   element: <RankedShortlist /> },
          { path: "campaigns/:id/compare",            element: <CandidateComparison /> },
          { path: "campaigns/:id/behavioral-flags",   element: <BehavioralFlags /> },
          { path: "assessments",                      element: <AssessmentsList /> },
          { path: "assessments/create",               element: <AssessmentBuilder /> },
          { path: "assessments/:id/edit",             element: <AssessmentBuilder /> },
          { path: "assessments/:id/preview",          element: <AssessmentPreview /> },
          { path: "analytics",                        element: <HRAnalytics /> },
          { path: "behavioral",                       element: <BehavioralAnalytics /> },
          { path: "anti-cheat",                       element: <AntiCheatConfig /> },
          { path: "notifications",                    element: <NotificationCenter /> },
          { path: "settings",                         element: <HRSettings /> },
        ],
      },
    ],
  },

  // ── Admin (Admin role only) ────────────────────────────────
  {
    path: "/",
    element: <ProtectedRoute allowedRoles={["Admin"]} />,
    children: [
      {
        path: "admin",
        element: (
          <Suspense fallback={null}>
            <AdminLayout />
          </Suspense>
        ),
        children: [
          { index: true,                                        element: <AdminDashboard /> },
          { path: "practice-assessments",                       element: <AdminPracticeAssessments /> },
          { path: "practice-assessments/create",               element: <AssessmentBuilder /> },
          { path: "practice-assessments/:id/edit",             element: <AssessmentBuilder /> },
        ],
      },
    ],
  },

  // ── 404 ───────────────────────────────────────────────────
  { path: "403",  element: <ForbiddenPage /> },
  { path: "*",   element: <NotFoundPage /> },
]);

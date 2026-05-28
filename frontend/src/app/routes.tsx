import { createBrowserRouter } from "react-router-dom";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { RedirectIfAuthenticated } from "../components/RedirectIfAuthenticated";

// Public pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import SignupRoleSelection from "./pages/SignupRoleSelection";
import CandidateSignup from "./pages/CandidateSignup";
import CompanySignup from "./pages/CompanySignup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import RoleSelection from "./pages/RoleSelection";
import FeatureOverview from "./pages/FeatureOverview";
import NavigationGuide from "./pages/NavigationGuide";
import SystemArchitecture from "./pages/SystemArchitecture";

// Layouts
import HRLayout from "./components/layouts/HRLayout";
import CandidateLayout from "./components/layouts/CandidateLayout";
import AdminLayout from "./components/layouts/AdminLayout";

// HR Pages
import HRDashboard from "./pages/hr/HRDashboard";
import CompanyProfile from "./pages/hr/CompanyProfile";
import CampaignsList from "./pages/hr/CampaignsList";
import CreateCampaign from "./pages/hr/CreateCampaign";
import CampaignDetails from "./pages/hr/CampaignDetails";
import ApplicantsPipeline from "./pages/hr/ApplicantsPipeline";
import ApplicantProfile from "./pages/hr/ApplicantProfile";
import AssessmentBuilderImproved from "./pages/hr/AssessmentBuilderImproved";
import AssessmentsListImproved from "./pages/hr/AssessmentsListImproved";
import ThresholdRules from "./pages/hr/ThresholdRules";
import NotificationCenter from "./pages/hr/NotificationCenter";
import RankedShortlist from "./pages/hr/RankedShortlist";
import CandidateComparison from "./pages/hr/CandidateComparison";
import HRAnalytics from "./pages/hr/HRAnalytics";
import BehavioralFlags from "./pages/hr/BehavioralFlags";
import AntiCheatConfig from "./pages/hr/AntiCheatConfig";
import AssessmentPreview from "./pages/hr/AssessmentPreview";

// Candidate Pages
import CandidateDashboard from "./pages/candidate/CandidateDashboard";
import CandidateProfile from "./pages/candidate/CandidateProfile";
import JobsList from "./pages/candidate/JobsList";
import JobDetails from "./pages/candidate/JobDetails";
import MyApplications from "./pages/candidate/MyApplications";
import ApplicationFlow from "./pages/candidate/ApplicationFlow";
import PracticeMode from "./pages/candidate/PracticeMode";
import TakeAssessment from "./pages/candidate/TakeAssessment";
import AssessmentResults from "./pages/candidate/AssessmentResults";
import ReadinessScore from "./pages/candidate/ReadinessScore";
import SkillGapAnalysis from "./pages/candidate/SkillGapAnalysis";
import Recommendations from "./pages/candidate/Recommendations";
import ProgressHistory from "./pages/candidate/ProgressHistory";
import CandidateSettings from "./pages/candidate/CandidateSettings";
import SavedJobs from "./pages/candidate/SavedJobs";
import CandidateNotifications from "./pages/candidate/CandidateNotifications";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminPracticeAssessments from "./pages/admin/AdminPracticeAssessments";

import NotFoundPage from "../components/NotFoundPage";
import ForbiddenPage from "../components/ForbiddenPage";

export const router = createBrowserRouter([
  { path: "/", Component: Landing },
  { path: "/features", Component: FeatureOverview },
  { path: "/navigation-guide", Component: NavigationGuide },
  { path: "/system-architecture", Component: SystemArchitecture },
  { path: "/role-selection", Component: RoleSelection },

  // Auth pages — bounce logged-in users to their dashboard
  {
    Component: RedirectIfAuthenticated,
    children: [
      { path: "/login", Component: Login },
      { path: "/register", Component: SignupRoleSelection },
      { path: "/signup/candidate", Component: CandidateSignup },
      { path: "/signup/company", Component: CompanySignup },
      { path: "/forgot-password", Component: ForgotPassword },
      { path: "/reset-password", Component: ResetPassword },
    ],
  },

  // HR (HR role only)
  {
    element: <ProtectedRoute allowedRoles={["HR"]} />,
    children: [
      {
        path: "/hr",
        Component: HRLayout,
        children: [
          { index: true, Component: HRDashboard },
          { path: "company", Component: CompanyProfile },
          { path: "campaigns", Component: CampaignsList },
          { path: "campaigns/create", Component: CreateCampaign },
          { path: "campaigns/:id/edit", Component: CreateCampaign },
          { path: "campaigns/:id", Component: CampaignDetails },
          { path: "campaigns/:id/applicants", Component: ApplicantsPipeline },
          { path: "campaigns/:id/applicants/:applicantId", Component: ApplicantProfile },
          { path: "campaigns/:id/thresholds", Component: ThresholdRules },
          { path: "campaigns/:id/shortlist", Component: RankedShortlist },
          { path: "campaigns/:id/compare", Component: CandidateComparison },
          { path: "assessments", Component: AssessmentsListImproved },
          { path: "assessments/create", Component: AssessmentBuilderImproved },
          { path: "assessments/:id/preview", Component: AssessmentPreview },
          { path: "assessments/:id/edit", Component: AssessmentBuilderImproved },
          { path: "assessments/:id", Component: AssessmentBuilderImproved },
          { path: "notifications", Component: NotificationCenter },
          { path: "analytics", Component: HRAnalytics },
          { path: "behavioral-flags", Component: BehavioralFlags },
          { path: "anti-cheat", Component: AntiCheatConfig },
        ],
      },
    ],
  },

  // Candidate (Candidate role only)
  {
    element: <ProtectedRoute allowedRoles={["Candidate"]} />,
    children: [
      {
        path: "/candidate",
        Component: CandidateLayout,
        children: [
          { index: true, Component: CandidateDashboard },
          { path: "profile", Component: CandidateProfile },
          { path: "jobs", Component: JobsList },
          { path: "jobs/saved", Component: SavedJobs },
          { path: "jobs/:id/apply", Component: ApplicationFlow },
          { path: "jobs/:id", Component: JobDetails },
          { path: "applications", Component: MyApplications },
          { path: "practice", Component: PracticeMode },
          { path: "results/:id", Component: AssessmentResults },
          { path: "readiness", Component: ReadinessScore },
          { path: "skill-gaps", Component: SkillGapAnalysis },
          { path: "recommendations", Component: Recommendations },
          { path: "progress", Component: ProgressHistory },
          { path: "notifications", Component: CandidateNotifications },
          { path: "settings", Component: CandidateSettings },
        ],
      },
      // Assessment — fullscreen, no sidebar layout
      { path: "/candidate/assessment/:id", Component: TakeAssessment },
    ],
  },

  // Admin (Admin role only)
  {
    element: <ProtectedRoute allowedRoles={["Admin"]} />,
    children: [
      {
        path: "/admin",
        Component: AdminLayout,
        children: [
          { index: true, Component: AdminDashboard },
          { path: "practice-assessments", Component: AdminPracticeAssessments },
          { path: "practice-assessments/create", Component: AssessmentBuilderImproved },
          { path: "practice-assessments/:id/edit", Component: AssessmentBuilderImproved },
        ],
      },
    ],
  },

  { path: "/403", Component: ForbiddenPage },
  { path: "*", Component: NotFoundPage },
]);

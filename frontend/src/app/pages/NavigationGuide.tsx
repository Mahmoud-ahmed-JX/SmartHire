import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, MousePointer } from "lucide-react";

export default function NavigationGuide() {
  const workflows = [
    {
      title: "Custom Assessment Builder Workflow",
      color: "blue",
      description: "How to create role-specific tests with technical and soft skills sections",
      steps: [
        { label: "Go to HR Portal", path: "/hr" },
        { label: "Navigate to 'Campaigns' (Job Posting)", path: "/hr/campaigns" },
        { label: "Select a hiring campaign", path: "/hr/campaigns/1" },
        { label: "Click 'Manage Assessment' button", path: "/hr/campaigns/1/assessment" },
      ],
    },
    {
      title: "Rule-Based Filtering & Ranking Workflow",
      color: "green",
      description: "How to set automatic thresholds and view ranked candidates",
      steps: [
        { label: "Go to HR Portal", path: "/hr" },
        { label: "Select a campaign", path: "/hr/campaigns/1" },
        { label: "Click 'Configure Thresholds'", path: "/hr/campaigns/1/thresholds" },
        { label: "View Automatic Ranking & Shortlist", path: "/hr/campaigns/1/shortlist" },
      ],
    },
    {
      title: "Applicant Profile Review Workflow",
      color: "purple",
      description: "How to review structured candidate profiles and assessment results",
      steps: [
        { label: "Go to HR Portal", path: "/hr" },
        { label: "Navigate to Campaigns", path: "/hr/campaigns" },
        { label: "Open specific hiring campaign", path: "/hr/campaigns/1" },
        { label: "View Applicants Pipeline", path: "/hr/campaigns/1/applicants" },
        { label: "Review individual applicant profile", path: "/hr/campaigns/1/applicants/1" },
      ],
    },
    {
      title: "Candidate Application Workflow",
      color: "indigo",
      description: "How candidates apply and take technical & soft skills assessments",
      steps: [
        { label: "Go to Candidate Portal", path: "/candidate" },
        { label: "Browse available jobs", path: "/candidate/jobs" },
        { label: "View job details", path: "/candidate/jobs/1" },
        { label: "Submit application", path: "/candidate/jobs/1/apply" },
        { label: "Take adaptive assessment", path: "/candidate/assessment/1" },
        { label: "View results with feedback", path: "/candidate/results/1" },
      ],
    },
    {
      title: "Practice Assessment Mode & Skill Development",
      color: "amber",
      description: "How candidates use practice mode to prepare and improve",
      steps: [
        { label: "Go to Candidate Portal", path: "/candidate" },
        { label: "Start Practice Assessment Mode", path: "/candidate/practice" },
        { label: "Check Readiness Score", path: "/candidate/readiness" },
        { label: "Review Skill Gap Analysis", path: "/candidate/skill-gaps" },
        { label: "Get Smart Recommendations", path: "/candidate/recommendations" },
        { label: "Track Progress History", path: "/candidate/progress" },
      ],
    },
  ];

  const colorClasses = {
    blue: {
      bg: "bg-blue-50",
      border: "border-blue-200",
      text: "text-blue-900",
      badge: "bg-blue-600",
      hover: "hover:bg-blue-100",
    },
    green: {
      bg: "bg-green-50",
      border: "border-green-200",
      text: "text-green-900",
      badge: "bg-green-600",
      hover: "hover:bg-green-100",
    },
    purple: {
      bg: "bg-purple-50",
      border: "border-purple-200",
      text: "text-purple-900",
      badge: "bg-purple-600",
      hover: "hover:bg-purple-100",
    },
    indigo: {
      bg: "bg-indigo-50",
      border: "border-indigo-200",
      text: "text-indigo-900",
      badge: "bg-indigo-600",
      hover: "hover:bg-indigo-100",
    },
    amber: {
      bg: "bg-amber-50",
      border: "border-amber-200",
      text: "text-amber-900",
      badge: "bg-amber-600",
      hover: "hover:bg-amber-100",
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 p-8">
      <div className="max-w-6xl mx-auto">
        <Link
          to="/features"
          className="inline-flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Feature Overview
        </Link>

        <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 p-8 mb-8">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <MousePointer className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl text-zinc-900 mb-2">Navigation Guide</h1>
              <p className="text-zinc-600">
                Step-by-step workflows showing how to access and use all major features in SmartHire
              </p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900">
              <strong>Tip:</strong> Some features like Assessment Builder are nested within campaigns. 
              Follow these workflows to discover how all features connect together.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {workflows.map((workflow, workflowIndex) => {
            const colors = colorClasses[workflow.color as keyof typeof colorClasses];
            return (
              <div
                key={workflowIndex}
                className={`bg-white rounded-xl border ${colors.border} p-6`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-xl text-zinc-900 mb-1">{workflow.title}</h2>
                    <p className="text-sm text-zinc-600">{workflow.description}</p>
                  </div>
                  <span className={`px-3 py-1 ${colors.badge} text-white text-xs rounded-full`}>
                    {workflow.steps.length} steps
                  </span>
                </div>

                <div className="space-y-2">
                  {workflow.steps.map((step, stepIndex) => (
                    <div key={stepIndex} className="flex items-center gap-3">
                      <div className={`w-8 h-8 ${colors.bg} ${colors.text} rounded-full flex items-center justify-center flex-shrink-0 text-sm`}>
                        {stepIndex + 1}
                      </div>
                      
                      <Link
                        to={step.path}
                        className={`flex-1 px-4 py-3 ${colors.bg} border ${colors.border} rounded-lg ${colors.hover} transition-colors group`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-sm ${colors.text}`}>{step.label}</span>
                          <ArrowRight className={`w-4 h-4 ${colors.text} opacity-0 group-hover:opacity-100 transition-opacity`} />
                        </div>
                      </Link>
                      
                      {stepIndex < workflow.steps.length - 1 && (
                        <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center">
                          <div className={`w-1 h-6 ${colors.bg}`} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-zinc-200">
                  <Link
                    to={workflow.steps[workflow.steps.length - 1].path}
                    className={`inline-flex items-center gap-2 text-sm ${colors.text} hover:underline`}
                  >
                    Jump directly to final step
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 bg-gradient-to-r from-zinc-800 to-zinc-900 rounded-xl p-8 text-white">
          <h2 className="text-xl mb-4">Quick Access Tips</h2>
          <div className="grid grid-cols-2 gap-6 text-sm">
            <div>
              <h3 className="opacity-90 mb-2">Direct Links</h3>
              <p className="opacity-70">
                Click any step in the workflows above to jump directly to that page
              </p>
            </div>
            <div>
              <h3 className="opacity-90 mb-2">Sidebar Navigation</h3>
              <p className="opacity-70">
                Use "All Features" link in the sidebar to return to the complete feature list
              </p>
            </div>
            <div>
              <h3 className="opacity-90 mb-2">Nested Features</h3>
              <p className="opacity-70">
                Features like Assessment Builder are accessed through campaign pages
              </p>
            </div>
            <div>
              <h3 className="opacity-90 mb-2">Back Navigation</h3>
              <p className="opacity-70">
                Use the "Back" buttons on pages to navigate through the hierarchy
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
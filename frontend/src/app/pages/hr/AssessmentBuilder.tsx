import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, Menu, X } from "lucide-react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import BasicInfo from "./assessment-builder/BasicInfo";
import SectionsSetup from "./assessment-builder/SectionsSetup";
import QuestionBuilder from "./assessment-builder/QuestionBuilder";
import RulesSettings from "./assessment-builder/RulesSettings";
import ReviewPublish from "./assessment-builder/ReviewPublish";

const STEPS = [
  { id: 1, name: "Basic Info", key: "basic-info" },
  { id: 2, name: "Sections Setup", key: "sections" },
  { id: 3, name: "Question Builder", key: "questions" },
  { id: 4, name: "Rules & Settings", key: "rules" },
  { id: 5, name: "Review & Publish", key: "review" },
];

export interface Section {
  id: string;
  name: string;
  type: "technical" | "soft-skills" | "scenario";
  weight: number;
  timeLimit?: number;
  difficulty: "easy" | "medium" | "hard";
  questions: Question[];
}

export interface Question {
  id: string;
  text: string;
  type: "mcq-single" | "mcq-multiple" | "scenario";
  options: string[];
  correctAnswers: number[];
  score: number;
  difficulty: "easy" | "medium" | "hard";
  imageUrl?: string;
  codeSnippet?: string;
}

export interface AssessmentData {
  name: string;
  jobCampaignId: string;
  description: string;
  duration: number;
  difficulty: "easy" | "medium" | "hard";
  instructions: string;
  sections: Section[];
  adaptiveTesting: boolean;
  thresholds: {
    overall: number;
    technical: number;
    softSkills: number;
  };
  antiCheat: {
    timerEnforcement: boolean;
    randomizeQuestions: boolean;
    randomizeAnswers: boolean;
    tabSwitchDetection: boolean;
  };
  behaviorTracking: {
    timePerQuestion: boolean;
    answerChanges: boolean;
  };
}

export default function AssessmentBuilder() {
  const [currentStep, setCurrentStep] = useState(1);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [assessmentData, setAssessmentData] = useState<AssessmentData>({
    name: "",
    jobCampaignId: "1",
    description: "",
    duration: 60,
    difficulty: "medium",
    instructions: "",
    sections: [],
    adaptiveTesting: false,
    thresholds: {
      overall: 70,
      technical: 75,
      softSkills: 60,
    },
    antiCheat: {
      timerEnforcement: true,
      randomizeQuestions: true,
      randomizeAnswers: true,
      tabSwitchDetection: true,
    },
    behaviorTracking: {
      timePerQuestion: true,
      answerChanges: true,
    },
  });

  const updateAssessmentData = (updates: Partial<AssessmentData>) => {
    setAssessmentData((prev) => ({ ...prev, ...updates }));
  };

  const canProceed = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!(assessmentData.name && assessmentData.description);
      case 2:
        return assessmentData.sections.length > 0;
      case 3:
        return assessmentData.sections.every((s) => s.questions.length > 0);
      default:
        return true;
    }
  };

  const goToStep = (stepId: number) => {
    setCurrentStep(stepId);
  };

  const nextStep = () => {
    if (currentStep < STEPS.length && canProceed(currentStep)) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="min-h-screen bg-zinc-50">
        {/* Header */}
        <div className="bg-white border-b border-zinc-200">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <Link
              to="/hr/assessments"
              className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-3 text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Assessments Library
            </Link>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="lg:hidden p-2 hover:bg-zinc-100 rounded-lg"
                >
                  {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
                <div className="min-w-0 flex-1">
                  <h1 className="text-lg sm:text-xl lg:text-2xl text-zinc-900 truncate">Assessment Builder</h1>
                  <p className="text-xs sm:text-sm text-zinc-600 mt-1 truncate">
                    {assessmentData.name || "Create a new reusable assessment"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-xs sm:text-sm text-zinc-500 whitespace-nowrap hidden sm:block">
                  Draft · Auto-saved
                </div>
                <button className="px-3 sm:px-4 py-2 bg-blue-600 text-white text-xs sm:text-sm rounded-lg hover:bg-blue-700 transition-colors">
                  Save & Publish
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex h-[calc(100vh-120px)] relative">
          {/* Mobile sidebar overlay */}
          {sidebarOpen && (
            <div
              className="lg:hidden fixed inset-0 bg-black/50 z-40"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          {/* Sidebar Navigation */}
          <div className={`
            fixed lg:static inset-y-0 left-0 z-40
            w-72 bg-white border-r border-zinc-200 p-4 sm:p-6
            transform transition-transform duration-200 ease-in-out
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}>
            <div className="space-y-1">
              {STEPS.map((step, index) => {
                const isActive = currentStep === step.id;
                const isCompleted = currentStep > step.id;
                const isClickable = index === 0 || canProceed(index);

                return (
                  <button
                    key={step.id}
                    onClick={() => {
                      if (isClickable) {
                        goToStep(step.id);
                        setSidebarOpen(false);
                      }
                    }}
                    disabled={!isClickable}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      isActive
                        ? "bg-blue-50 text-blue-700 border border-blue-200"
                        : isCompleted
                        ? "text-zinc-700 hover:bg-zinc-50"
                        : "text-zinc-400 cursor-not-allowed"
                    }`}
                  >
                    <div
                      className={`flex items-center justify-center w-7 h-7 rounded-full text-xs ${
                        isCompleted
                          ? "bg-green-100 text-green-700"
                          : isActive
                          ? "bg-blue-600 text-white"
                          : "bg-zinc-100 text-zinc-400"
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <span>{step.id}</span>
                      )}
                    </div>
                    <span className="text-sm">{step.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Progress Summary */}
            <div className="mt-8 pt-8 border-t border-zinc-200">
              <h3 className="text-xs text-zinc-500 uppercase tracking-wider mb-4">
                Progress
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-600">Sections</span>
                  <span className="text-zinc-900">
                    {assessmentData.sections.length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-600">Questions</span>
                  <span className="text-zinc-900">
                    {assessmentData.sections.reduce(
                      (sum, s) => sum + s.questions.length,
                      0
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-600">Est. Duration</span>
                  <span className="text-zinc-900">
                    {assessmentData.sections.reduce(
                      (sum, s) => sum + (s.timeLimit || 0),
                      0
                    )}{" "}
                    min
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
              {currentStep === 1 && (
                <BasicInfo
                  data={assessmentData}
                  updateData={updateAssessmentData}
                  onNext={nextStep}
                />
              )}
              {currentStep === 2 && (
                <SectionsSetup
                  sections={assessmentData.sections}
                  updateSections={(sections) =>
                    updateAssessmentData({ sections })
                  }
                  onNext={nextStep}
                  onPrev={prevStep}
                />
              )}
              {currentStep === 3 && (
                <QuestionBuilder
                  sections={assessmentData.sections}
                  updateSections={(sections) =>
                    updateAssessmentData({ sections })
                  }
                  onNext={nextStep}
                  onPrev={prevStep}
                />
              )}
              {currentStep === 4 && (
                <RulesSettings
                  data={assessmentData}
                  updateData={updateAssessmentData}
                  onNext={nextStep}
                  onPrev={prevStep}
                />
              )}
              {currentStep === 5 && (
                <ReviewPublish
                  data={assessmentData}
                  onPrev={prevStep}
                  onEdit={goToStep}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </DndProvider>
  );
}

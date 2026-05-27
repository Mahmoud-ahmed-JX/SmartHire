import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, Plus, GripVertical, Trash2, Edit2, X, Upload, FileText, Loader } from "lucide-react";
import { useToast } from "../../components/Toast";

interface Question {
  id: string;
  text: string;
  type: string;
  score: number;
  difficulty: string;
}

interface Section {
  id: string;
  name: string;
  type: string;
  weight: number;
  questions: Question[];
}

const STEPS = [
  { id: 1, name: "Basic Info", key: "basic" },
  { id: 2, name: "Sections", key: "sections" },
  { id: 3, name: "Questions", key: "questions" },
  { id: 4, name: "Review", key: "review" },
];

export default function AssessmentBuilderImproved() {
  const { showToast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [assessmentName, setAssessmentName] = useState("");
  const [sections, setSections] = useState<Section[]>([]);
  const [showPDFImport, setShowPDFImport] = useState(false);
  const [showNewQuestionModal, setShowNewQuestionModal] = useState(false);
  const [currentSectionId, setCurrentSectionId] = useState<string | null>(null);
  const [isPDFUploading, setIsPDFUploading] = useState(false);
  const [extractedQuestions, setExtractedQuestions] = useState<Question[]>([]);
  const [selectedExtractedQuestions, setSelectedExtractedQuestions] = useState<string[]>([]);
  const [showFullExamImport, setShowFullExamImport] = useState(false);
  const [isFullExamUploading, setIsFullExamUploading] = useState(false);
  const [extractedExam, setExtractedExam] = useState<{ name: string; sections: Section[] } | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{ type: 'section' | 'question'; id: string; sectionId?: string } | null>(null);

  const addSection = (preset?: { name: string; type: string }) => {
    const newSection: Section = {
      id: `section-${Date.now()}`,
      name: preset?.name || "New Section",
      type: preset?.type || "technical",
      weight: 50,
      questions: [],
    };
    setSections([...sections, newSection]);
  };

  const openPDFImport = (sectionId: string) => {
    setCurrentSectionId(sectionId);
    setShowPDFImport(true);
    setExtractedQuestions([]);
  };

  const openNewQuestionModal = (sectionId: string) => {
    setCurrentSectionId(sectionId);
    setShowNewQuestionModal(true);
  };

  const handlePDFUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsPDFUploading(true);

    // Simulate PDF extraction
    setTimeout(() => {
      const mockExtractedQuestions: Question[] = [
        {
          id: `extracted-${Date.now()}-1`,
          text: "What is the difference between let, const, and var in JavaScript?",
          type: "MCQ",
          score: 10,
          difficulty: "Easy",
        },
        {
          id: `extracted-${Date.now()}-2`,
          text: "Explain the concept of closures in JavaScript",
          type: "Scenario",
          score: 15,
          difficulty: "Medium",
        },
        {
          id: `extracted-${Date.now()}-3`,
          text: "How do React Hooks improve functional components?",
          type: "Scenario",
          score: 15,
          difficulty: "Medium",
        },
      ];

      setExtractedQuestions(mockExtractedQuestions);
      setIsPDFUploading(false);
      showToast("PDF processed successfully! Review and select questions to import.", "success");
    }, 2000);
  };

  const importExtractedQuestions = () => {
    if (!currentSectionId) return;

    const questionsToAdd = extractedQuestions
      .filter(q => selectedExtractedQuestions.includes(q.id));

    setSections(sections.map(s =>
      s.id === currentSectionId
        ? { ...s, questions: [...s.questions, ...questionsToAdd] }
        : s
    ));

    setShowPDFImport(false);
    setSelectedExtractedQuestions([]);
    setExtractedQuestions([]);
    setCurrentSectionId(null);
    showToast(`${questionsToAdd.length} question(s) imported successfully!`, "success");
  };

  const createNewQuestion = (questionData: { text: string; type: string; difficulty: string; score: number }) => {
    if (!currentSectionId) return;

    const newQuestion: Question = {
      id: `question-${Date.now()}`,
      ...questionData,
    };

    setSections(sections.map(s =>
      s.id === currentSectionId
        ? { ...s, questions: [...s.questions, newQuestion] }
        : s
    ));

    setShowNewQuestionModal(false);
    setCurrentSectionId(null);
    showToast("Question added successfully!", "success");
  };

  const handleFullExamUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsFullExamUploading(true);

    // Simulate full exam extraction
    setTimeout(() => {
      const mockExtractedExam = {
        name: "Frontend Developer Assessment",
        sections: [
          {
            id: `section-${Date.now()}-1`,
            name: "Technical Skills",
            type: "technical",
            weight: 60,
            questions: [
              {
                id: `q-${Date.now()}-1`,
                text: "What is the difference between let, const, and var in JavaScript?",
                type: "MCQ",
                score: 10,
                difficulty: "Easy",
              },
              {
                id: `q-${Date.now()}-2`,
                text: "Explain the concept of closures in JavaScript",
                type: "Scenario",
                score: 15,
                difficulty: "Medium",
              },
              {
                id: `q-${Date.now()}-3`,
                text: "How do React Hooks improve functional components?",
                type: "Scenario",
                score: 15,
                difficulty: "Medium",
              },
            ],
          },
          {
            id: `section-${Date.now()}-2`,
            name: "Soft Skills",
            type: "soft-skills",
            weight: 40,
            questions: [
              {
                id: `q-${Date.now()}-4`,
                text: "Describe a situation where you had to work with a difficult team member",
                type: "Scenario",
                score: 20,
                difficulty: "Medium",
              },
              {
                id: `q-${Date.now()}-5`,
                text: "How do you prioritize tasks when dealing with multiple deadlines?",
                type: "Scenario",
                score: 15,
                difficulty: "Easy",
              },
            ],
          },
        ],
      };

      setExtractedExam(mockExtractedExam);
      setIsFullExamUploading(false);
      showToast("Full exam extracted successfully! Review and customize before importing.", "success");
    }, 2500);
  };

  const importFullExam = () => {
    if (!extractedExam) return;

    setAssessmentName(extractedExam.name);
    setSections(extractedExam.sections);
    setShowFullExamImport(false);
    setExtractedExam(null);
    setCurrentStep(2);
    showToast("Exam imported! You can now customize sections and questions.", "success");
  };

  const handleDeleteConfirm = () => {
    if (!deleteConfirmation) return;

    if (deleteConfirmation.type === 'section') {
      setSections(sections.filter(s => s.id !== deleteConfirmation.id));
      showToast("Section deleted successfully", "success");
    } else if (deleteConfirmation.type === 'question' && deleteConfirmation.sectionId) {
      setSections(sections.map(s =>
        s.id === deleteConfirmation.sectionId
          ? { ...s, questions: s.questions.filter(q => q.id !== deleteConfirmation.id) }
          : s
      ));
      showToast("Question deleted successfully", "success");
    }

    setDeleteConfirmation(null);
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <div className="bg-white border-b border-zinc-200">
        <div className="px-4 sm:px-6 lg:px-8 py-4">
          <Link
            to="/hr/assessments"
            className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-3 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Assessments
          </Link>
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h1 className="text-lg sm:text-xl text-zinc-900">
                {assessmentName || "New Assessment"}
              </h1>
              <p className="text-xs sm:text-sm text-zinc-600 mt-1">
                Auto-saved 2 minutes ago
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => showToast("Assessment saved as draft", "success")}
                className="px-4 py-2 text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50 text-sm"
              >
                Save Draft
              </button>
              <button
                onClick={() => showToast("Assessment published successfully!", "success")}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
              >
                Publish
              </button>
            </div>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="px-4 sm:px-6 lg:px-8 pb-4">
          <div className="flex items-center justify-between max-w-3xl">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex items-center flex-1">
                <button
                  onClick={() => setCurrentStep(step.id)}
                  className="flex items-center gap-3 group"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                      currentStep >= step.id
                        ? "bg-blue-600 text-white"
                        : "bg-zinc-200 text-zinc-600"
                    }`}
                  >
                    {currentStep > step.id ? <Check className="w-4 h-4" /> : step.id}
                  </div>
                  <span
                    className={`text-sm ${
                      currentStep >= step.id ? "text-zinc-900" : "text-zinc-500"
                    } hidden sm:inline`}
                  >
                    {step.name}
                  </span>
                </button>
                {index < STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 ${
                      currentStep > step.id ? "bg-blue-600" : "bg-zinc-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Step 1: Basic Info */}
        {currentStep === 1 && (
          <div className="bg-white rounded-xl border border-zinc-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg text-zinc-900">Basic Information</h2>
              <button
                onClick={() => setShowFullExamImport(true)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm"
              >
                <Upload className="w-4 h-4" />
                Import Full Exam
              </button>
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-sm text-zinc-700 mb-2">Assessment Name *</label>
                <input
                  type="text"
                  value={assessmentName}
                  onChange={(e) => setAssessmentName(e.target.value)}
                  placeholder="e.g., Frontend Developer Assessment"
                  className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-700 mb-2">Description</label>
                <textarea
                  rows={3}
                  placeholder="Brief description of this assessment"
                  className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Duration (minutes)</label>
                  <input
                    type="number"
                    defaultValue={60}
                    className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Difficulty</label>
                  <select className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option>Easy</option>
                    <option>Medium</option>
                    <option>Hard</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end mt-6">
              <button
                onClick={() => setCurrentStep(2)}
                disabled={!assessmentName}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Sections */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-zinc-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg text-zinc-900">Assessment Sections</h2>
                <button
                  onClick={() => addSection()}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                >
                  <Plus className="w-4 h-4" />
                  Add Section
                </button>
              </div>

              {/* Quick Presets */}
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-900 mb-3">Quick Start: Add common sections</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      addSection({ name: "Technical Skills", type: "technical" });
                      addSection({ name: "Soft Skills", type: "soft-skills" });
                    }}
                    className="px-3 py-1.5 bg-white border border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 text-sm"
                  >
                    Technical + Soft Skills
                  </button>
                  <button
                    onClick={() => {
                      addSection({ name: "Coding Challenge", type: "technical" });
                      addSection({ name: "System Design", type: "technical" });
                    }}
                    className="px-3 py-1.5 bg-white border border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 text-sm"
                  >
                    Coding + Design
                  </button>
                </div>
              </div>

              {/* Sections List */}
              {sections.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8 text-zinc-400" />
                  </div>
                  <p className="text-zinc-600 mb-2">No sections yet</p>
                  <p className="text-sm text-zinc-500">Add sections to organize your assessment</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {sections.map((section) => (
                    <div
                      key={section.id}
                      className="p-4 border border-zinc-200 rounded-lg hover:border-blue-300 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <GripVertical className="w-5 h-5 text-zinc-400 cursor-move" />
                        <div className="flex-1">
                          <input
                            type="text"
                            value={section.name}
                            onChange={(e) =>
                              setSections(sections.map(s =>
                                s.id === section.id ? { ...s, name: e.target.value } : s
                              ))
                            }
                            className="text-sm text-zinc-900 border-none focus:outline-none focus:ring-0 p-0 w-full"
                          />
                          <p className="text-xs text-zinc-500 mt-1">
                            Weight: {section.weight}% • {section.questions.length} questions
                          </p>
                        </div>
                        <button className="p-2 hover:bg-zinc-100 rounded-lg">
                          <Edit2 className="w-4 h-4 text-zinc-600" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmation({ type: 'section', id: section.id })}
                          className="p-2 hover:bg-red-100 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-between">
              <button
                onClick={() => setCurrentStep(1)}
                className="px-6 py-2 text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50"
              >
                Back
              </button>
              <button
                onClick={() => setCurrentStep(3)}
                disabled={sections.length === 0}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Questions */}
        {currentStep === 3 && (
          <div className="space-y-6">
            {sections.map((section) => (
              <div key={section.id} className="bg-white rounded-xl border border-zinc-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base text-zinc-900">{section.name}</h3>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openPDFImport(section.id)}
                      className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                    >
                      <Upload className="w-4 h-4" />
                      Import from PDF
                    </button>
                    <button
                      onClick={() => openNewQuestionModal(section.id)}
                      className="flex items-center gap-2 px-3 py-1.5 border border-zinc-300 rounded-lg hover:bg-zinc-50 text-sm"
                    >
                      <Plus className="w-4 h-4" />
                      Create New
                    </button>
                  </div>
                </div>

                {section.questions.length === 0 ? (
                  <div className="text-center py-8 border-2 border-dashed border-zinc-200 rounded-lg">
                    <p className="text-sm text-zinc-600">No questions added yet</p>
                    <p className="text-xs text-zinc-500 mt-1">Import from question bank or create new</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {section.questions.map((question, index) => (
                      <div
                        key={question.id}
                        className="p-4 border border-zinc-200 rounded-lg flex items-start gap-3"
                      >
                        <GripVertical className="w-5 h-5 text-zinc-400 mt-1 cursor-move" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs text-zinc-500">Q{index + 1}</span>
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded">
                              {question.type}
                            </span>
                            <span className="px-2 py-0.5 bg-green-50 text-green-700 text-xs rounded">
                              {question.difficulty}
                            </span>
                          </div>
                          <p className="text-sm text-zinc-900">{question.text}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button className="p-2 hover:bg-zinc-100 rounded-lg">
                            <Edit2 className="w-4 h-4 text-zinc-600" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmation({ type: 'question', id: question.id, sectionId: section.id })}
                            className="p-2 hover:bg-red-100 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <div className="flex justify-between">
              <button
                onClick={() => setCurrentStep(2)}
                className="px-6 py-2 text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50"
              >
                Back
              </button>
              <button
                onClick={() => setCurrentStep(4)}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Review
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Review */}
        {currentStep === 4 && (
          <div className="bg-white rounded-xl border border-zinc-200 p-6">
            <h2 className="text-lg text-zinc-900 mb-6">Review & Publish</h2>

            <div className="space-y-6">
              <div>
                <h3 className="text-sm text-zinc-700 mb-2">Assessment Name</h3>
                <p className="text-zinc-900">{assessmentName}</p>
              </div>

              <div>
                <h3 className="text-sm text-zinc-700 mb-2">Structure</h3>
                <div className="space-y-2">
                  {sections.map((section) => (
                    <div key={section.id} className="flex items-center justify-between p-3 bg-zinc-50 rounded-lg">
                      <span className="text-sm text-zinc-900">{section.name}</span>
                      <span className="text-sm text-zinc-600">{section.questions.length} questions</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-zinc-200">
                <div>
                  <div className="text-xs text-zinc-500 mb-1">Total Questions</div>
                  <div className="text-2xl text-zinc-900">
                    {sections.reduce((sum, s) => sum + s.questions.length, 0)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 mb-1">Sections</div>
                  <div className="text-2xl text-zinc-900">{sections.length}</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 mb-1">Est. Duration</div>
                  <div className="text-2xl text-zinc-900">60 min</div>
                </div>
              </div>
            </div>

            <div className="flex justify-between mt-6 pt-6 border-t border-zinc-200">
              <button
                onClick={() => setCurrentStep(3)}
                className="px-6 py-2 text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50"
              >
                Back
              </button>
              <div className="flex gap-3">
                <button
                  onClick={() => showToast("Assessment saved as draft", "success")}
                  className="px-6 py-2 text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50"
                >
                  Save Draft
                </button>
                <Link
                  to="/hr/assessments"
                  onClick={() => showToast("Assessment published successfully!", "success")}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Publish Assessment
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* PDF Import Modal */}
      {showPDFImport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-zinc-200 flex items-center justify-between">
              <div>
                <h2 className="text-xl text-zinc-900">Import Questions from PDF</h2>
                <p className="text-sm text-zinc-600 mt-1">
                  Upload a PDF file to extract questions
                </p>
              </div>
              <button
                onClick={() => {
                  setShowPDFImport(false);
                  setExtractedQuestions([]);
                  setSelectedExtractedQuestions([]);
                }}
                className="p-2 hover:bg-zinc-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {extractedQuestions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  {isPDFUploading ? (
                    <>
                      <Loader className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                      <p className="text-sm text-zinc-900 mb-2">Processing PDF...</p>
                      <p className="text-xs text-zinc-600">Extracting questions from your document</p>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
                        <Upload className="w-8 h-8 text-blue-600" />
                      </div>
                      <h3 className="text-sm text-zinc-900 mb-2">Upload a PDF file</h3>
                      <p className="text-xs text-zinc-600 mb-6 text-center max-w-md">
                        Upload a PDF containing questions and we'll automatically extract them for you to review
                      </p>
                      <label className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer">
                        <input
                          type="file"
                          accept=".pdf"
                          onChange={handlePDFUpload}
                          className="hidden"
                        />
                        Choose PDF File
                      </label>
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-900">
                      Successfully extracted {extractedQuestions.length} questions. Review and select questions to import.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {extractedQuestions.map((question) => (
                      <label
                        key={question.id}
                        className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          selectedExtractedQuestions.includes(question.id)
                            ? "border-blue-500 bg-blue-50"
                            : "border-zinc-200 hover:border-blue-300"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={selectedExtractedQuestions.includes(question.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedExtractedQuestions([...selectedExtractedQuestions, question.id]);
                              } else {
                                setSelectedExtractedQuestions(
                                  selectedExtractedQuestions.filter(id => id !== question.id)
                                );
                              }
                            }}
                            className="mt-1 rounded"
                          />
                          <div className="flex-1">
                            <p className="text-sm text-zinc-900 mb-2">{question.text}</p>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded">
                                {question.type}
                              </span>
                              <span className="px-2 py-0.5 bg-amber-50 text-amber-700 text-xs rounded">
                                {question.difficulty}
                              </span>
                              <span className="px-2 py-0.5 bg-zinc-100 text-zinc-700 text-xs rounded">
                                {question.score} points
                              </span>
                            </div>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {extractedQuestions.length > 0 && (
              <div className="p-6 border-t border-zinc-200 flex justify-between items-center">
                <p className="text-sm text-zinc-600">
                  {selectedExtractedQuestions.length} question{selectedExtractedQuestions.length !== 1 ? 's' : ''} selected
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowPDFImport(false);
                      setExtractedQuestions([]);
                      setSelectedExtractedQuestions([]);
                    }}
                    className="px-4 py-2 text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={importExtractedQuestions}
                    disabled={selectedExtractedQuestions.length === 0}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Import ({selectedExtractedQuestions.length})
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Full Exam Import Modal */}
      {showFullExamImport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-zinc-200 flex items-center justify-between">
              <div>
                <h2 className="text-xl text-zinc-900">Import Full Exam</h2>
                <p className="text-sm text-zinc-600 mt-1">
                  Upload a PDF or document containing a complete assessment structure
                </p>
              </div>
              <button
                onClick={() => {
                  setShowFullExamImport(false);
                  setExtractedExam(null);
                }}
                className="p-2 hover:bg-zinc-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {!extractedExam ? (
                <div className="flex flex-col items-center justify-center py-12">
                  {isFullExamUploading ? (
                    <>
                      <Loader className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
                      <p className="text-sm text-zinc-900 mb-2">Processing document...</p>
                      <p className="text-xs text-zinc-600">Extracting sections, questions, and structure</p>
                    </>
                  ) : (
                    <>
                      <div className="w-20 h-20 bg-indigo-50 rounded-xl flex items-center justify-center mb-4">
                        <FileText className="w-10 h-10 text-indigo-600" />
                      </div>
                      <h3 className="text-base text-zinc-900 mb-2">Upload Full Exam Document</h3>
                      <p className="text-sm text-zinc-600 mb-6 text-center max-w-lg">
                        Upload a PDF or document file containing your complete exam structure.
                        We'll extract all sections, questions, and metadata automatically.
                      </p>
                      <label className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer">
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={handleFullExamUpload}
                          className="hidden"
                        />
                        Choose Document
                      </label>
                      <p className="text-xs text-zinc-500 mt-4">Supports PDF, DOC, and DOCX files</p>
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-900">
                      Successfully extracted {extractedExam.sections.length} sections with{" "}
                      {extractedExam.sections.reduce((sum, s) => sum + s.questions.length, 0)} total questions.
                      Review and customize before importing.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm text-zinc-700 mb-2">Assessment Name</label>
                    <input
                      type="text"
                      value={extractedExam.name}
                      onChange={(e) =>
                        setExtractedExam({ ...extractedExam, name: e.target.value })
                      }
                      className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <h3 className="text-sm text-zinc-900 mb-3">Extracted Sections & Questions</h3>
                    <div className="space-y-4">
                      {extractedExam.sections.map((section, sIndex) => (
                        <div key={section.id} className="border border-zinc-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <h4 className="text-sm text-zinc-900">{section.name}</h4>
                              <p className="text-xs text-zinc-500">
                                Weight: {section.weight}% • {section.questions.length} questions
                              </p>
                            </div>
                            <span className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded">
                              Section {sIndex + 1}
                            </span>
                          </div>

                          <div className="space-y-2 pl-4 border-l-2 border-zinc-200">
                            {section.questions.map((question, qIndex) => (
                              <div key={question.id} className="py-2">
                                <div className="flex items-start gap-2 mb-1">
                                  <span className="text-xs text-zinc-500 mt-0.5">Q{qIndex + 1}.</span>
                                  <div className="flex-1">
                                    <p className="text-sm text-zinc-900">{question.text}</p>
                                    <div className="flex flex-wrap items-center gap-2 mt-2">
                                      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded">
                                        {question.type}
                                      </span>
                                      <span className="px-2 py-0.5 bg-amber-50 text-amber-700 text-xs rounded">
                                        {question.difficulty}
                                      </span>
                                      <span className="px-2 py-0.5 bg-zinc-100 text-zinc-700 text-xs rounded">
                                        {question.score} pts
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {extractedExam && (
              <div className="p-6 border-t border-zinc-200 flex justify-between items-center">
                <p className="text-sm text-zinc-600">
                  {extractedExam.sections.length} sections •{" "}
                  {extractedExam.sections.reduce((sum, s) => sum + s.questions.length, 0)} questions
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowFullExamImport(false);
                      setExtractedExam(null);
                    }}
                    className="px-4 py-2 text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={importFullExam}
                    className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                  >
                    Import Exam
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create New Question Modal */}
      {showNewQuestionModal && (
        <NewQuestionModal
          onClose={() => setShowNewQuestionModal(false)}
          onCreate={createNewQuestion}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="mb-4">
              <h2 className="text-lg text-zinc-900 mb-2">Confirm Deletion</h2>
              <p className="text-sm text-zinc-600">
                Are you sure you want to delete this {deleteConfirmation.type}? This action cannot be undone.
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirmation(null)}
                className="px-4 py-2 text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// New Question Modal Component
function NewQuestionModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (data: { text: string; type: string; difficulty: string; score: number }) => void;
}) {
  const [questionText, setQuestionText] = useState("");
  const [questionType, setQuestionType] = useState("MCQ");
  const [difficulty, setDifficulty] = useState("Medium");
  const [score, setScore] = useState(10);

  const handleCreate = () => {
    if (!questionText.trim()) return;

    onCreate({
      text: questionText,
      type: questionType,
      difficulty,
      score,
    });

    setQuestionText("");
    setQuestionType("MCQ");
    setDifficulty("Medium");
    setScore(10);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full">
        <div className="p-6 border-b border-zinc-200 flex items-center justify-between">
          <h2 className="text-xl text-zinc-900">Create New Question</h2>
          <button onClick={onClose} className="p-2 hover:bg-zinc-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="block text-sm text-zinc-700 mb-2">Question Text *</label>
            <textarea
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Enter the question text..."
              rows={4}
              className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-zinc-700 mb-2">Type</label>
              <select
                value={questionType}
                onChange={(e) => setQuestionType(e.target.value)}
                className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option>MCQ</option>
                <option>Multiple Choice</option>
                <option>Scenario</option>
                <option>Coding</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-zinc-700 mb-2">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-zinc-700 mb-2">Score</label>
              <input
                type="number"
                value={score}
                onChange={(e) => setScore(Number(e.target.value))}
                min={1}
                max={100}
                className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-zinc-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!questionText.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add Question
          </button>
        </div>
      </div>
    </div>
  );
}

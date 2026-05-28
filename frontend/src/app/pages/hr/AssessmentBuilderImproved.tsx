import { useState, useEffect } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { ArrowLeft, Check, Plus, GripVertical, Trash2, Edit2, X, Upload, FileText, Loader } from "lucide-react";
import { useToast } from "../../components/Toast";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";

interface QuestionOption {
  text: string;
  isCorrect: boolean;
}

interface Question {
  id: string;
  text: string;
  type: string;
  score: number;
  difficulty: string;
  options?: QuestionOption[];
}

interface Section {
  id: string;
  name: string;
  type: string;
  weight: number;
  questions: Question[];
}

// Draft question returned by the PDF extraction job
interface ExtractedDraft {
  id: string;
  questionText: string;
  questionType: string;
  difficulty: string;
  category: string;
  suggestedOptionsJson?: string;
}

// Shape returned by the backend AssessmentDto
interface BackendAssessment {
  id: string;
  name: string;
  description?: string;
  durationMinutes: number;
  difficulty: string;
  sections?: {
    id: string;
    name: string;
    type: string;
    weightPercentage: number;
    questions?: {
      id: string;
      text: string;
      type: string;
      scorePoints: number;
      difficulty: string;
      options?: { text: string; isCorrect: boolean }[];
    }[];
  }[];
}

const STEPS = [
  { id: 1, name: "Basic Info", key: "basic" },
  { id: 2, name: "Sections", key: "sections" },
  { id: 3, name: "Questions", key: "questions" },
  { id: 4, name: "Review", key: "review" },
];

// ── Local ↔ backend enum mapping ───────────────────────────────
const SECTION_TYPE_MAP: Record<string, string> = {
  technical: "Technical",
  "soft-skills": "SoftSkills",
  softskills: "SoftSkills",
  behavioral: "Behavioral",
  coding: "Coding",
  general: "General",
};
const SECTION_TYPE_REVERSE: Record<string, string> = {
  Technical: "technical",
  SoftSkills: "soft-skills",
  Behavioral: "behavioral",
  Coding: "coding",
  General: "general",
};
const QUESTION_TYPE_MAP: Record<string, string> = {
  MCQ: "SingleChoice",
  "Single Choice": "SingleChoice",
  "Multiple Choice": "MultipleChoice",
  Scenario: "Scenario",
  Coding: "Coding",
  "Open Ended": "OpenEnded",
  OpenEnded: "OpenEnded",
};
const QUESTION_TYPE_REVERSE: Record<string, string> = {
  SingleChoice: "MCQ",
  MultipleChoice: "Multiple Choice",
  Scenario: "Scenario",
  Coding: "Coding",
  OpenEnded: "Open Ended",
};
const CATEGORY_FOR_SECTION: Record<string, string> = {
  technical: "Technical",
  "soft-skills": "SoftSkills",
  behavioral: "Behavioral",
  coding: "Technical",
  general: "General",
};

function mapDifficulty(d: string): string {
  const v = (d || "").toLowerCase();
  if (v === "easy") return "Easy";
  if (v === "hard") return "Hard";
  if (v === "mixed") return "Mixed";
  return "Medium";
}

export default function AssessmentBuilderImproved() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { id: editId } = useParams<{ id: string }>();
  const isEdit = Boolean(editId);

  // The same builder serves HR assessments and Admin practice assessments.
  const isAdmin = location.pathname.startsWith("/admin");
  const EP = isAdmin
    ? {
        list: ENDPOINTS.ADMIN.PRACTICE_ASSESSMENTS,
        detail: ENDPOINTS.ADMIN.PRACTICE_ASSESSMENT,
        sections: ENDPOINTS.ADMIN.PRACTICE_SECTIONS,
        section: ENDPOINTS.ADMIN.PRACTICE_SECTION,
        questions: ENDPOINTS.ADMIN.PRACTICE_QUESTIONS,
        publish: ENDPOINTS.ADMIN.PUBLISH_PRACTICE,
        backTo: "/admin/practice-assessments",
        pdfUpload: ENDPOINTS.ADMIN.PDF_UPLOAD,
        pdfStatus: ENDPOINTS.ADMIN.PDF_STATUS,
        pdfQuestions: ENDPOINTS.ADMIN.PDF_QUESTIONS,
      }
    : {
        list: ENDPOINTS.HR.ASSESSMENTS,
        detail: ENDPOINTS.HR.ASSESSMENT,
        sections: ENDPOINTS.HR.SECTIONS,
        section: ENDPOINTS.HR.SECTION,
        questions: ENDPOINTS.HR.QUESTIONS,
        publish: ENDPOINTS.HR.PUBLISH_ASSESSMENT,
        backTo: "/hr/assessments",
        pdfUpload: ENDPOINTS.HR.PDF_UPLOAD,
        pdfStatus: ENDPOINTS.HR.PDF_STATUS,
        pdfQuestions: ENDPOINTS.HR.PDF_QUESTIONS,
      };

  const [currentStep, setCurrentStep] = useState(1);
  const [assessmentName, setAssessmentName] = useState("");
  const [description, setDescription] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(60);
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
  const [saving, setSaving] = useState(false);

  // ── Edit mode: load the existing assessment ─────────────────
  useEffect(() => {
    if (!editId) return;
    api.get<BackendAssessment>(EP.detail(editId))
      .then((a) => {
        setAssessmentName(a.name ?? "");
        setDescription(a.description ?? "");
        setDurationMinutes(a.durationMinutes ?? 60);
        setSections((a.sections ?? []).map((s) => ({
          id: s.id,
          name: s.name,
          type: SECTION_TYPE_REVERSE[s.type] ?? "general",
          weight: Number(s.weightPercentage) || 0,
          questions: (s.questions ?? []).map((q) => ({
            id: q.id,
            text: q.text,
            type: QUESTION_TYPE_REVERSE[q.type] ?? "MCQ",
            score: q.scorePoints ?? 10,
            difficulty: mapDifficulty(q.difficulty),
            options: (q.options ?? []).map((o) => ({ text: o.text, isCorrect: o.isCorrect })),
          })),
        })));
      })
      .catch((err) => showToast(err instanceof Error ? err.message : "Failed to load assessment", "error"));
  }, [editId, showToast]);

  // ── Persist the whole assessment (create or update) ─────────
  const persist = async (publish: boolean) => {
    if (!assessmentName.trim()) {
      showToast("Please enter an assessment name", "error");
      setCurrentStep(1);
      return;
    }
    setSaving(true);
    try {
      // 1) Create or update the assessment shell
      let assessmentId = editId ?? "";
      const shell = {
        name: assessmentName,
        description: description || undefined,
        instructions: undefined,
        durationMinutes,
        difficulty: "Mixed",
      };
      if (isEdit && editId) {
        await api.put<BackendAssessment>(EP.detail(editId), shell);
        assessmentId = editId;
        // Replace sections: delete existing then recreate (simplest correct path)
        const existing = await api.get<BackendAssessment>(EP.detail(editId));
        for (const s of existing.sections ?? []) {
          await api.delete(EP.section(s.id)).catch(() => {});
        }
      } else {
        const created = await api.post<BackendAssessment>(EP.list, shell);
        assessmentId = created.id;
      }

      // 2) Create sections and their questions
      let order = 0;
      for (const s of sections) {
        const createdSection = await api.post<{ id: string }>(EP.sections(assessmentId), {
          name: s.name,
          type: SECTION_TYPE_MAP[s.type] ?? "General",
          weightPercentage: s.weight,
          timeLimitMinutes: null,
          difficulty: "Mixed",
          orderIndex: order++,
        });
        for (const q of s.questions) {
          const opts = (q.options ?? []).map((o, i) => ({
            text: o.text,
            isCorrect: o.isCorrect,
            orderIndex: i,
          }));
          await api.post(EP.questions(createdSection.id), {
            text: q.text,
            type: QUESTION_TYPE_MAP[q.type] ?? "SingleChoice",
            category: CATEGORY_FOR_SECTION[s.type] ?? "General",
            topic: undefined,
            difficulty: mapDifficulty(q.difficulty),
            scorePoints: q.score,
            codeSnippet: undefined,
            imageUrl: undefined,
            explanation: undefined,
            options: opts,
          });
        }
      }

      // 3) Optionally publish
      if (publish) {
        await api.post(EP.publish(assessmentId));
      }

      showToast(publish ? "Assessment published!" : "Assessment saved as draft", "success");
      navigate(EP.backTo);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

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

  const pollPdfJob = async (jobId: string): Promise<void> => {
    // Poll the extraction job until it completes or fails (max ~60s).
    for (let i = 0; i < 30; i++) {
      const job = await api.get<{ id: string; status: string; draftCount: number; errorMessage?: string }>(
        EP.pdfStatus(jobId)
      );
      if (job.status === "Completed") return;
      if (job.status === "Failed") {
        throw new Error(job.errorMessage || "PDF extraction failed.");
      }
      await new Promise((r) => setTimeout(r, 2000));
    }
    throw new Error("PDF extraction timed out. Try again.");
  };

  const handlePDFUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsPDFUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const job = await api.upload<{ id: string }>(EP.pdfUpload, fd);
      await pollPdfJob(job.id);
      const drafts = await api.get<ExtractedDraft[]>(EP.pdfQuestions(job.id));

      const mapped: Question[] = drafts.map((d) => {
        let options: QuestionOption[] = [];
        if (d.suggestedOptionsJson) {
          try {
            const parsed = JSON.parse(d.suggestedOptionsJson) as Array<string | { text: string; isCorrect?: boolean }>;
            options = parsed.map((o) =>
              typeof o === "string" ? { text: o, isCorrect: false } : { text: o.text, isCorrect: Boolean(o.isCorrect) }
            );
          } catch {
            options = [];
          }
        }
        return {
          id: d.id,
          text: d.questionText,
          type: QUESTION_TYPE_REVERSE[d.questionType] ?? "MCQ",
          score: 10,
          difficulty: mapDifficulty(d.difficulty),
          options,
        };
      });

      setExtractedQuestions(mapped);
      showToast(`PDF processed — ${mapped.length} question(s) found. Select which to import.`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "PDF processing failed", "error");
    } finally {
      setIsPDFUploading(false);
    }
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

  const createNewQuestion = (questionData: { text: string; type: string; difficulty: string; score: number; options?: QuestionOption[] }) => {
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

  const handleFullExamUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsFullExamUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const job = await api.upload<{ id: string }>(EP.pdfUpload, fd);
      await pollPdfJob(job.id);
      const drafts = await api.get<ExtractedDraft[]>(EP.pdfQuestions(job.id));

      // Group the extracted drafts into sections by their category.
      const byCategory = new Map<string, Question[]>();
      for (const d of drafts) {
        let options: QuestionOption[] = [];
        if (d.suggestedOptionsJson) {
          try {
            const parsed = JSON.parse(d.suggestedOptionsJson) as Array<string | { text: string; isCorrect?: boolean }>;
            options = parsed.map((o) =>
              typeof o === "string" ? { text: o, isCorrect: false } : { text: o.text, isCorrect: Boolean(o.isCorrect) }
            );
          } catch {
            options = [];
          }
        }
        const localType = SECTION_TYPE_REVERSE[d.category] ?? "general";
        const q: Question = {
          id: d.id,
          text: d.questionText,
          type: QUESTION_TYPE_REVERSE[d.questionType] ?? "MCQ",
          score: 10,
          difficulty: mapDifficulty(d.difficulty),
          options,
        };
        if (!byCategory.has(localType)) byCategory.set(localType, []);
        byCategory.get(localType)!.push(q);
      }

      const exam = {
        name: file.name.replace(/\.pdf$/i, ""),
        sections: Array.from(byCategory.entries()).map(([type, questions], idx) => ({
          id: `section-${Date.now()}-${idx}`,
          name: type === "soft-skills" ? "Soft Skills" : type.charAt(0).toUpperCase() + type.slice(1),
          type,
          weight: Math.round(100 / byCategory.size),
          questions,
        })),
      };

      setExtractedExam(exam);
      showToast(`Full exam extracted — ${drafts.length} question(s). Review before importing.`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Full exam extraction failed", "error");
    } finally {
      setIsFullExamUploading(false);
    }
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
            to={EP.backTo}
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
                {isEdit ? "Editing assessment" : "Draft — not yet saved"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => persist(false)}
                disabled={saving}
                className="px-4 py-2 text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50 text-sm disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save Draft"}
              </button>
              <button
                onClick={() => persist(true)}
                disabled={saving}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm disabled:opacity-50"
              >
                {saving ? "Publishing…" : "Publish"}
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
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description of this assessment"
                  className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Duration (minutes)</label>
                  <input
                    type="number"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    min={1}
                    className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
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
                  onClick={() => persist(false)}
                  disabled={saving}
                  className="px-6 py-2 text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50 disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Save Draft"}
                </button>
                <button
                  onClick={() => persist(true)}
                  disabled={saving}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "Publishing…" : "Publish Assessment"}
                </button>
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
  onCreate: (data: { text: string; type: string; difficulty: string; score: number; options?: QuestionOption[] }) => void;
}) {
  const [questionText, setQuestionText] = useState("");
  const [questionType, setQuestionType] = useState("MCQ");
  const [difficulty, setDifficulty] = useState("Medium");
  const [score, setScore] = useState(10);
  const [options, setOptions] = useState<QuestionOption[]>([
    { text: "", isCorrect: true },
    { text: "", isCorrect: false },
  ]);

  const isChoice = questionType === "MCQ" || questionType === "Multiple Choice";

  const setOptionText = (i: number, text: string) =>
    setOptions((prev) => prev.map((o, idx) => (idx === i ? { ...o, text } : o)));
  const setCorrect = (i: number) =>
    setOptions((prev) => prev.map((o, idx) =>
      questionType === "MCQ"
        ? { ...o, isCorrect: idx === i }            // single-correct
        : idx === i ? { ...o, isCorrect: !o.isCorrect } : o // multi-correct
    ));
  const addOption = () => setOptions((prev) => [...prev, { text: "", isCorrect: false }]);
  const removeOption = (i: number) => setOptions((prev) => prev.filter((_, idx) => idx !== i));

  const handleCreate = () => {
    if (!questionText.trim()) return;
    const cleanOptions = isChoice
      ? options.filter((o) => o.text.trim()).map((o) => ({ text: o.text.trim(), isCorrect: o.isCorrect }))
      : [];
    if (isChoice && cleanOptions.length < 2) return;
    if (isChoice && !cleanOptions.some((o) => o.isCorrect)) return;

    onCreate({
      text: questionText,
      type: questionType,
      difficulty,
      score,
      options: cleanOptions,
    });

    setQuestionText("");
    setQuestionType("MCQ");
    setDifficulty("Medium");
    setScore(10);
    setOptions([{ text: "", isCorrect: true }, { text: "", isCorrect: false }]);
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

          {isChoice && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm text-zinc-700">
                  Answer Options{" "}
                  <span className="text-xs text-zinc-500">
                    ({questionType === "MCQ" ? "select one correct" : "select all correct"})
                  </span>
                </label>
                <button
                  type="button"
                  onClick={addOption}
                  className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add option
                </button>
              </div>
              <div className="space-y-2">
                {options.map((opt, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      type={questionType === "MCQ" ? "radio" : "checkbox"}
                      checked={opt.isCorrect}
                      onChange={() => setCorrect(i)}
                      className="flex-shrink-0"
                      title="Mark as correct"
                    />
                    <input
                      type="text"
                      value={opt.text}
                      onChange={(e) => setOptionText(i, e.target.value)}
                      placeholder={`Option ${i + 1}`}
                      className="flex-1 px-3 py-2 border border-zinc-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(i)}
                        className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <p className="text-xs text-zinc-500 mt-2">
                Provide at least 2 options and mark the correct answer{questionType === "Multiple Choice" ? "(s)" : ""}.
              </p>
            </div>
          )}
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

import { useState, useEffect, type ChangeEvent } from "react";
import { Link, useNavigate, useParams, useSearchParams, useLocation } from "react-router-dom";
import { ArrowLeftIcon, PlusIcon, UploadIcon, FileTextIcon, XIcon, CheckIcon, CheckCircle2Icon } from "../../../components/Icons";
import { api, ApiValidationError } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import styles from "./AssessmentBuilder.module.css";

// ─── Types ────────────────────────────────────────────────────

interface Question {
  id: string;
  text: string;
  type: string;
  score: number;
  difficulty: string;
  options?: string[];         // SingleChoice / MultipleChoice answer choices (4 items)
  correctAnswer?: number;     // SingleChoice: index of the single correct option (0-3)
  correctAnswers?: number[];  // MultipleChoice: indices of all correct options
  codeTemplate?: string;      // Coding starter code / expected output
}

interface Section {
  id: string;
  name: string;
  type: string;
  weight: number;
  questions: Question[];
}

// ─── Spinner ──────────────────────────────────────────────────

const Spinner = () => (
  <div className={styles.spinner} />
);

// ─── Step indicator ───────────────────────────────────────────

const STEPS = [
  { id: 1, name: "Basic Info"  },
  { id: 2, name: "Sections"   },
  { id: 3, name: "Questions"  },
  { id: 4, name: "Review"     },
];

// ─── Grip icon ────────────────────────────────────────────────

const GripIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/>
    <circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>
  </svg>
);

const TrashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
  </svg>
);

const EditSmIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);

// ─── Template presets ──────────────────────────────────────────────────────

const TEMPLATE_PRESETS: Record<string, { name: string; description: string; duration: number; difficulty: string; sections: Section[] }> = {
  t1: { name: "Frontend Developer Assessment",   description: "React, TypeScript, CSS, problem solving", duration: 60, difficulty: "Medium",
    sections: [{ id: "tp-s1", name: "Technical Skills",  type: "Technical",  weight: 50, questions: [] }, { id: "tp-s2", name: "Problem Solving",  type: "Technical",  weight: 30, questions: [] }, { id: "tp-s3", name: "Communication",    type: "SoftSkills", weight: 20, questions: [] }] },
  t2: { name: "Backend Developer Assessment",    description: "Node.js, SQL, API design, algorithms", duration: 60, difficulty: "Medium",
    sections: [{ id: "tp-s4", name: "Database & SQL",    type: "Technical",  weight: 40, questions: [] }, { id: "tp-s5", name: "API Design",        type: "Technical",  weight: 40, questions: [] }, { id: "tp-s6", name: "Soft Skills",       type: "SoftSkills", weight: 20, questions: [] }] },
  t3: { name: "Product Manager Assessment",      description: "Strategy, analytics, communication", duration: 50, difficulty: "Medium",
    sections: [{ id: "tp-s7", name: "Product Thinking",  type: "Technical",  weight: 40, questions: [] }, { id: "tp-s8", name: "Data & Analytics", type: "Technical",  weight: 30, questions: [] }, { id: "tp-s9", name: "Communication",    type: "SoftSkills", weight: 30, questions: [] }] },
  t4: { name: "UX Designer Assessment",          description: "Design thinking, tools, user research", duration: 45, difficulty: "Medium",
    sections: [{ id: "tp-sa", name: "Design Process",    type: "Technical",  weight: 50, questions: [] }, { id: "tp-sb", name: "User Research",     type: "Technical",  weight: 30, questions: [] }, { id: "tp-sc", name: "Collaboration",    type: "SoftSkills", weight: 20, questions: [] }] },
  t5: { name: "Data Analyst Assessment",         description: "SQL, statistics, data visualization", duration: 50, difficulty: "Medium",
    sections: [{ id: "tp-sd", name: "SQL & Databases",   type: "Technical",  weight: 50, questions: [] }, { id: "tp-se", name: "Statistics",        type: "Technical",  weight: 30, questions: [] }, { id: "tp-sf", name: "Communication",    type: "SoftSkills", weight: 20, questions: [] }] },
  t6: { name: "Soft Skills Assessment",          description: "Communication, teamwork, leadership", duration: 30, difficulty: "Easy",
    sections: [{ id: "tp-sg", name: "Communication",     type: "SoftSkills", weight: 40, questions: [] }, { id: "tp-sh", name: "Teamwork",          type: "SoftSkills", weight: 30, questions: [] }, { id: "tp-si", name: "Problem Handling", type: "SoftSkills", weight: 30, questions: [] }] },
};

// ─── Helpers ──────────────────────────────────────────────────

const isUUID = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

function mapQTypeToBackend(t: string): string {
  const m: Record<string, string> = {
    MCQ: "SingleChoice",
    MultipleChoice: "MultipleChoice",
    Scenario: "Scenario",
    "Open Ended": "OpenEnded",
    Coding: "Coding",
  };
  return m[t] ?? "SingleChoice";
}

function mapQTypeFromBackend(t: string): string {
  const m: Record<string, string> = {
    SingleChoice: "MCQ",
    MultipleChoice: "MultipleChoice",  // no longer collapsed into MCQ
    OpenEnded: "Open Ended",
    Scenario: "Scenario",
    Coding: "Coding",
  };
  return m[t] ?? "MCQ";
}

// Returns true when an adaptive assessment contains a non-MCQ question type.
// Adaptive mode only supports SingleChoice (MCQ) — all other types require non-adaptive.
function isAdaptiveIncompatible(type: string, adaptive: boolean) {
  return adaptive && type !== "MCQ";
}

function tryParseOptions(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    if (Array.isArray(parsed)) return parsed.map((o: unknown) => typeof o === "string" ? o : ((o as any).text ?? (o as any).Text ?? ""));
  } catch { /* ignore */ }
  return [];
}

function tryParseCorrectAnswer(json: string): number {
  try {
    const parsed = JSON.parse(json) as any[];
    if (Array.isArray(parsed)) {
      const idx = parsed.findIndex(o => o.IsCorrect === true || o.isCorrect === true);
      return idx >= 0 ? idx : 0;
    }
  } catch { /* ignore */ }
  return 0;
}

interface ExtractedDraftDto { id: string; questionText: string; questionType: string; difficulty: string; category: string; suggestedOptionsJson?: string; }

// ─── Component ────────────────────────────────────────────────

export default function AssessmentBuilder() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const templateKey  = searchParams.get("template");

  const location       = useLocation();
  const isAdmin        = location.pathname.startsWith("/admin");
  const backHref       = isAdmin ? "/admin/practice-assessments" : "/hr/assessments";

  const isEditMode     = !!id;
  const isTemplateMode = !!templateKey && !id;
  const pageTitle      = isEditMode ? "Edit Assessment" : isTemplateMode ? "Create from Template" : "New Assessment";

  // ── State ─────────────────────────────────────────────────
  const [step, setStep]                   = useState(1);
  const [assessmentName, setAssessmentName] = useState("");
  const [description, setDescription]     = useState("");
  const [duration, setDuration]           = useState(60);
  const [difficulty, setDifficulty]       = useState("Medium");
  const [sections, setSections]           = useState<Section[]>([]);

  // PDF import modal
  const [showPDFImport, setShowPDFImport]     = useState(false);
  const [currentSectionId, setCurrentSectionId] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading]           = useState(false);
  const [extractedQs, setExtractedQs]         = useState<Question[]>([]);
  const [selectedExtracted, setSelectedExtracted] = useState<string[]>([]);

  // Full exam import modal
  const [showFullExam, setShowFullExam]       = useState(false);
  const [fullExamLoading, setFullExamLoading] = useState(false);
  const [extractedExam, setExtractedExam]     = useState<{ name: string; sections: Section[] } | null>(null);

  // PDF extraction job tracking
  const [pdfJobId, setPdfJobId]               = useState<string | null>(null);

  // New question modal
  const [showNewQ, setShowNewQ]               = useState(false);
  const [newQText, setNewQText]               = useState("");
  const [newQType, setNewQType]               = useState("MCQ");
  const [newQDifficulty, setNewQDifficulty]   = useState("Medium");
  const [newQScore, setNewQScore]             = useState(10);

  // Edit question modal
  const [editingQ, setEditingQ]               = useState<{ q: Question; sectionId: string } | null>(null);
  const [editQText, setEditQText]             = useState("");
  const [editQType, setEditQType]             = useState("MCQ");
  const [editQDifficulty, setEditQDifficulty] = useState("Medium");
  const [editQScore, setEditQScore]           = useState(10);
  const [editQOptions, setEditQOptions]       = useState<string[]>(["", "", "", ""]);
  const [editQCorrectAnswer, setEditQCorrectAnswer] = useState(0);
  const [editQCorrectAnswers, setEditQCorrectAnswers] = useState<number[]>([]);  // MultipleChoice
  const [editQCodeTemplate, setEditQCodeTemplate]   = useState("");

  // New question extra answer fields
  const [newQOptions, setNewQOptions]         = useState<string[]>(["", "", "", ""]);
  const [newQCorrectAnswer, setNewQCorrectAnswer]   = useState(0);
  const [newQCorrectAnswers, setNewQCorrectAnswers] = useState<number[]>([]);  // MultipleChoice
  const [newQCodeTemplate, setNewQCodeTemplate]     = useState("");

  // Delete confirm
  const [deleteTarget, setDeleteTarget]       = useState<{ type: "section" | "question"; id: string; sectionId?: string } | null>(null);

  // Published
  const [published, setPublished]             = useState(false);

  // Feedback message
  const [savedMsg, setSavedMsg]               = useState("");

  // Adaptive testing toggle
  const [isAdaptive, setIsAdaptive]           = useState(false);

  // Draft validation errors
  const [draftErrors, setDraftErrors]         = useState<{ name?: string; description?: string; duration?: string }>({});

  // Publish validation errors (from backend or pre-flight)
  const [publishErrors, setPublishErrors]     = useState<string[] | null>(null);

  // ── Load data for edit/template mode ──────────────────────
  useEffect(() => {
    if (isEditMode && id) {
      // Edit mode: fetch from real API
      const endpoint = isAdmin ? ENDPOINTS.ADMIN.PRACTICE_ASSESSMENT(id) : ENDPOINTS.HR.ASSESSMENT(id);
      api.get<any>(endpoint).then(full => {
        if (!full) return;
        if (full.status === "Published" || full.status === "Archived") {
          alert("This assessment is published and cannot be edited. Archive it first to make changes.");
          navigate(backHref);
          return;
        }
        setAssessmentName(full.name ?? "");
        setDescription(full.description ?? "");
        setDuration(full.durationMinutes ?? 60);
        setDifficulty(full.difficulty ?? "Medium");
        setIsAdaptive(full.isAdaptive ?? false);
        if (full.sections?.length) {
          setSections(full.sections.map((s: any) => ({
            id:        s.id,
            name:      s.name,
            type:      s.sectionType ?? s.type ?? "Technical",
            weight:    s.weightPercentage ?? s.weight ?? 50,
            questions: (s.questions ?? []).map((q: any) => {
              const rawType = q.questionType ?? q.type ?? "SingleChoice";
              const frontendType = mapQTypeFromBackend(rawType);
              const opts = (q.options ?? []) as any[];
              return {
                id:           q.id,
                text:         q.text,
                type:         frontendType,
                score:        q.scorePoints ?? q.score ?? 10,
                difficulty:   q.difficulty ?? "Medium",
                options:      opts.map((o: any) => o.text ?? o),
                correctAnswer: opts.findIndex((o: any) => o.isCorrect || o.IsCorrect),
                // MultipleChoice: collect all correct option indices
                correctAnswers: frontendType === "MultipleChoice"
                  ? opts.reduce((acc: number[], o: any, i: number) =>
                      (o.isCorrect || o.IsCorrect) ? [...acc, i] : acc, [])
                  : undefined,
              };
            }),
          })));
        }
      }).catch(() => {});
    } else if (isTemplateMode && templateKey && TEMPLATE_PRESETS[templateKey]) {
      // Template mode: pre-populate from template preset
      const tpl = TEMPLATE_PRESETS[templateKey];
      setAssessmentName(tpl.name);
      setDescription(tpl.description);
      setDuration(tpl.duration);
      setDifficulty(tpl.difficulty);
      setSections(tpl.sections.map(s => ({ ...s, id: `${s.id}-${Date.now()}` })));
    }
  }, [id, templateKey, isEditMode, isTemplateMode]);

  // ── Publish / Save handlers ────────────────────────────────

  async function persistAssessment(publish: boolean) {
    const assessmentBody = { name: assessmentName, description, durationMinutes: duration, difficulty, isAdaptive };
    let assessmentId: string;

    if (isEditMode && id) {
      const putUrl = isAdmin ? ENDPOINTS.ADMIN.PRACTICE_ASSESSMENT(id) : ENDPOINTS.HR.ASSESSMENT(id);
      await api.put(putUrl, assessmentBody);
      assessmentId = id;
    } else {
      const endpoint = isAdmin ? ENDPOINTS.ADMIN.PRACTICE_ASSESSMENTS : ENDPOINTS.HR.ASSESSMENTS;
      const created = await api.post<{ id: string }>(endpoint, assessmentBody);
      assessmentId = created.id;
    }

    // Create / update sections and their questions
    for (let si = 0; si < sections.length; si++) {
      const s = sections[si];
      const sectionBody = { name: s.name, type: s.type, weightPercentage: s.weight, timeLimitMinutes: null, difficulty, orderIndex: si + 1 };
      let sectionId: string;

      if (isUUID(s.id)) {
        // Existing section in edit mode — update metadata
        const sectionUrl = isAdmin ? ENDPOINTS.ADMIN.PRACTICE_SECTION(s.id) : ENDPOINTS.HR.SECTION(s.id);
        await api.put(sectionUrl, sectionBody);
        sectionId = s.id;
      } else {
        // New section — create it
        const sectionsUrl = isAdmin ? ENDPOINTS.ADMIN.PRACTICE_SECTIONS(assessmentId) : ENDPOINTS.HR.SECTIONS(assessmentId);
        const created = await api.post<{ id: string }>(sectionsUrl, sectionBody);
        sectionId = created.id;
      }

      // Create new questions (existing questions already have UUID ids — skip them)
      for (let qi = 0; qi < s.questions.length; qi++) {
        const q = s.questions[qi];
        if (isUUID(q.id)) continue;
        const questionBody = {
          text: q.text,
          type: mapQTypeToBackend(q.type),
          category: "General",
          difficulty: q.difficulty,
          scorePoints: q.score,
          orderIndex: qi + 1,
          codeSnippet: q.type === "Coding" ? (q.codeTemplate ?? null) : null,
          options: (q.type === "MCQ" || q.type === "MultipleChoice") && q.options
            ? q.options.filter(o => o.trim()).map((o, i) => ({
                text: o,
                isCorrect: q.type === "MultipleChoice"
                  ? (q.correctAnswers ?? []).includes(i)
                  : i === (q.correctAnswer ?? 0),
                orderIndex: i + 1,
              }))
            : [],
        };
        const questionsUrl = isAdmin ? ENDPOINTS.ADMIN.PRACTICE_QUESTIONS(sectionId) : ENDPOINTS.HR.QUESTIONS(sectionId);
        await api.post(questionsUrl, questionBody);
      }
    }

    if (publish) {
      const publishUrl = isAdmin ? ENDPOINTS.ADMIN.PUBLISH_PRACTICE(assessmentId) : ENDPOINTS.HR.PUBLISH_ASSESSMENT(assessmentId);
      await api.post(publishUrl);
    }
    return assessmentId;
  }

  async function handlePublish() {
    setPublishErrors(null);
    try {
      await persistAssessment(true);
      setPublished(true);
    } catch (e: any) {
      if (e instanceof ApiValidationError) {
        setPublishErrors(e.errors);
      } else {
        setPublishErrors([e.message ?? "Failed to publish assessment."]);
      }
    }
  }

  async function handleSaveDraft() {
    const errors: { name?: string; description?: string; duration?: string } = {};
    if (!assessmentName.trim())       errors.name        = "Assessment name is required";
    if (!description.trim())          errors.description = "Description is required";
    if (!duration || duration < 15)   errors.duration    = "Duration must be at least 15 minutes";

    if (Object.keys(errors).length > 0) {
      setDraftErrors(errors);
      setStep(1);
      return;
    }
    setDraftErrors({});
    try {
      await persistAssessment(false);
      setSavedMsg("Saved as draft");
      setTimeout(() => navigate(backHref), 1000);
    } catch (e: any) { setSavedMsg(`Error: ${e.message}`); }
  }

  // ── Helpers ───────────────────────────────────────────────

  const normType = (t: string): "Technical" | "SoftSkills" =>
    (t === "SoftSkills" || t === "soft-skills" || t.toLowerCase().startsWith("soft")) ? "SoftSkills" : "Technical";

  const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  const addSection = (preset?: { name: string; type: string }) => {
    const type = normType(preset?.type ?? "Technical");
    setSections(prev => [...prev, {
      id: `s-${uid()}`,
      name: preset?.name ?? "New Section",
      type,
      weight: 50,
      questions: [],
    }]);
  };

  const updateSectionName = (id: string, name: string) =>
    setSections(prev => prev.map(s => s.id === id ? { ...s, name } : s));

  const updateSectionType = (id: string, type: "Technical" | "SoftSkills") =>
    setSections(prev => prev.map(s => s.id === id ? { ...s, type } : s));

  const updateSectionWeight = (id: string, weight: number) => {
    const clamped = Math.max(1, Math.min(100, isNaN(weight) ? 1 : weight));
    setSections(prev => prev.map(s => s.id === id ? { ...s, weight: clamped } : s));
  };

  const openPDFImport = (sectionId: string) => {
    setCurrentSectionId(sectionId);
    setExtractedQs([]);
    setSelectedExtracted([]);
    setShowPDFImport(true);
  };

  const openNewQModal = (sectionId: string) => {
    setCurrentSectionId(sectionId);
    setNewQText(""); setNewQType("MCQ"); setNewQDifficulty("Medium"); setNewQScore(10);
    setNewQOptions(["", "", "", ""]); setNewQCorrectAnswer(0); setNewQCorrectAnswers([]); setNewQCodeTemplate("");
    setShowNewQ(true);
  };

  const handlePDFUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const fd = new FormData();
    fd.append("file", e.target.files[0]);
    setPdfLoading(true);
    try {
      const uploadUrl = isAdmin ? ENDPOINTS.ADMIN.PDF_UPLOAD : ENDPOINTS.HR.PDF_UPLOAD;
      const statusUrl = (id: string) => isAdmin ? ENDPOINTS.ADMIN.PDF_STATUS(id) : ENDPOINTS.HR.PDF_STATUS(id);
      const questionsUrl = (id: string) => isAdmin ? ENDPOINTS.ADMIN.PDF_QUESTIONS(id) : ENDPOINTS.HR.PDF_QUESTIONS(id);

      const job = await api.upload<{ id: string; status: string }>(uploadUrl, fd);
      let jobStatus = job.status;
      let attempts = 0;
      while (jobStatus !== "Completed" && jobStatus !== "Failed" && attempts < 30) {
        await new Promise(r => setTimeout(r, 2000));
        const updated = await api.get<{ id: string; status: string }>(statusUrl(job.id));
        jobStatus = updated.status;
        attempts++;
      }
      if (jobStatus !== "Completed")
        throw new Error(attempts >= 30
          ? "PDF extraction timed out after 60 seconds. Please try again with a smaller file."
          : "PDF extraction failed. Please check the file and try again.");
      const drafts = await api.get<ExtractedDraftDto[]>(questionsUrl(job.id));
      setPdfJobId(job.id);
      setExtractedQs(drafts.map(d => ({
        id: `eq-${d.id}`,
        text: d.questionText,
        type: mapQTypeFromBackend(d.questionType),
        score: 10,
        difficulty: d.difficulty,
        options: d.suggestedOptionsJson ? tryParseOptions(d.suggestedOptionsJson) : undefined,
        correctAnswer: d.suggestedOptionsJson ? tryParseCorrectAnswer(d.suggestedOptionsJson) : 0,
      })));
    } catch (err: any) {
      setSavedMsg(`PDF error: ${err.message}`);
      setShowPDFImport(false);
    } finally {
      setPdfLoading(false);
    }
  };

  const importExtractedQs = async () => {
    if (!currentSectionId) return;
    const isRealSection = isUUID(currentSectionId);
    if (!isAdmin && pdfJobId && isRealSection) {
      // HR with a saved section: convert drafts server-side so real Question rows are created
      const draftIds = selectedExtracted.map(id => id.replace('eq-', ''));
      try {
        const created = await api.post<any[]>(
          ENDPOINTS.HR.PDF_CONVERT(pdfJobId, currentSectionId),
          { selectedDraftIds: draftIds }
        );
        setSections(prev => prev.map(s => s.id === currentSectionId ? {
          ...s, questions: [...s.questions, ...created.map((q: any) => ({
            id: q.id as string,
            text: q.text as string,
            type: mapQTypeFromBackend(q.type ?? 'SingleChoice'),
            score: (q.scorePoints as number) ?? 10,
            difficulty: (q.difficulty as string) ?? 'Medium',
            options: Array.isArray(q.options) && q.options.length > 0
              ? q.options.map((o: any) => o.text ?? o.Text ?? '')
              : undefined,
            correctAnswer: Array.isArray(q.options)
              ? Math.max(0, q.options.findIndex((o: any) => o.isCorrect || o.IsCorrect))
              : 0,
          }))]
        } : s));
      } catch (err: any) {
        setSavedMsg(`Import error: ${err.message}`);
      }
    } else {
      // Admin path or unsaved section: add to local state; questions created on save
      const toAdd = extractedQs.filter(q => selectedExtracted.includes(q.id));
      setSections(prev => prev.map(s => s.id === currentSectionId ? { ...s, questions: [...s.questions, ...toAdd] } : s));
    }
    setShowPDFImport(false);
    setExtractedQs([]); setSelectedExtracted([]); setCurrentSectionId(null); setPdfJobId(null);
  };

  const handleFullExamUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const fd = new FormData();
    fd.append("file", e.target.files[0]);
    setFullExamLoading(true);
    try {
      const uploadUrl = isAdmin ? ENDPOINTS.ADMIN.PDF_UPLOAD : ENDPOINTS.HR.PDF_UPLOAD;
      const statusUrl = (id: string) => isAdmin ? ENDPOINTS.ADMIN.PDF_STATUS(id) : ENDPOINTS.HR.PDF_STATUS(id);
      const questionsUrl = (id: string) => isAdmin ? ENDPOINTS.ADMIN.PDF_QUESTIONS(id) : ENDPOINTS.HR.PDF_QUESTIONS(id);

      const job = await api.upload<{ id: string; status: string }>(uploadUrl, fd);
      let jobStatus = job.status;
      let attempts = 0;
      while (jobStatus !== "Completed" && jobStatus !== "Failed" && attempts < 30) {
        await new Promise(r => setTimeout(r, 2000));
        const updated = await api.get<{ id: string; status: string }>(statusUrl(job.id));
        jobStatus = updated.status;
        attempts++;
      }
      if (jobStatus !== "Completed")
        throw new Error(attempts >= 30
          ? "PDF extraction timed out after 60 seconds. Please try again with a smaller file."
          : "PDF extraction failed. Please check the file and try again.");
      const drafts = await api.get<ExtractedDraftDto[]>(questionsUrl(job.id));
      // Group questions by category to auto-create sections
      const grouped: Record<string, Question[]> = {};
      for (const d of drafts) {
        const cat = d.category || "General";
        if (!grouped[cat]) grouped[cat] = [];
        grouped[cat].push({ id: `eq-${d.id}`, text: d.questionText, type: mapQTypeFromBackend(d.questionType), score: 10, difficulty: d.difficulty, options: d.suggestedOptionsJson ? tryParseOptions(d.suggestedOptionsJson) : undefined, correctAnswer: d.suggestedOptionsJson ? tryParseCorrectAnswer(d.suggestedOptionsJson) : 0 });
      }
      const cats = Object.keys(grouped);
      const newSections: Section[] = cats.map((cat, i) => ({
        id: `s-pdf-${Date.now()}-${i}`,
        name: cat,
        type: cat === "SoftSkills" || cat === "Behavioral" ? "SoftSkills" : "Technical",
        weight: Math.floor(100 / cats.length),
        questions: grouped[cat],
      }));
      setExtractedExam({ name: "Imported Assessment", sections: newSections });
    } catch (err: any) {
      setSavedMsg(`PDF error: ${err.message}`);
      setShowFullExam(false);
    } finally {
      setFullExamLoading(false);
    }
  };

  const importFullExam = () => {
    if (!extractedExam) return;
    setAssessmentName(extractedExam.name);
    setSections(extractedExam.sections);
    setShowFullExam(false); setExtractedExam(null);
    setStep(2);
  };

  const addNewQuestion = () => {
    if (!currentSectionId || !newQText.trim()) return;
    const q: Question = {
      id: `q-${uid()}`, text: newQText, type: newQType, score: newQScore, difficulty: newQDifficulty,
      ...(newQType === "MCQ"           ? { options: newQOptions, correctAnswer: newQCorrectAnswer } : {}),
      ...(newQType === "MultipleChoice" ? { options: newQOptions, correctAnswers: newQCorrectAnswers } : {}),
      ...(newQType === "Coding"        ? { codeTemplate: newQCodeTemplate } : {}),
    };
    setSections(prev => prev.map(s => s.id === currentSectionId ? { ...s, questions: [...s.questions, q] } : s));
    setShowNewQ(false); setCurrentSectionId(null);
  };

  const openEditQModal = (q: Question, sectionId: string) => {
    setEditingQ({ q, sectionId });
    setEditQText(q.text);
    setEditQType(q.type);
    setEditQDifficulty(q.difficulty);
    setEditQScore(q.score);
    setEditQOptions(q.options ?? ["", "", "", ""]);
    setEditQCorrectAnswer(q.correctAnswer ?? 0);
    setEditQCorrectAnswers(q.correctAnswers ?? []);
    setEditQCodeTemplate(q.codeTemplate ?? "");
  };

  const saveEditQuestion = async () => {
    if (!editingQ || !editQText.trim()) return;
    // If the question already exists on the backend (UUID id), persist the change
    if (isEditMode && isUUID(editingQ.q.id) && isUUID(editingQ.sectionId)) {
      const questionBody = {
        text: editQText,
        type: mapQTypeToBackend(editQType),
        category: "General",
        difficulty: editQDifficulty,
        scorePoints: editQScore,
        options: (editQType === "MCQ" || editQType === "MultipleChoice") && editQOptions
          ? editQOptions.filter(o => o.trim()).map((o, i) => ({
              text: o,
              isCorrect: editQType === "MultipleChoice"
                ? editQCorrectAnswers.includes(i)
                : i === editQCorrectAnswer,
              orderIndex: i + 1,
            }))
          : [],
      };
      const qUrl = isAdmin
        ? `${ENDPOINTS.ADMIN.PRACTICE_QUESTIONS(editingQ.sectionId)}/${editingQ.q.id}`
        : `${ENDPOINTS.HR.QUESTIONS(editingQ.sectionId)}/${editingQ.q.id}`;
      try { await api.put(qUrl, questionBody); } catch { /* local state still updated */ }
    }
    setSections(prev => prev.map(s =>
      s.id === editingQ.sectionId
        ? { ...s, questions: s.questions.map(q => q.id === editingQ.q.id ? {
              ...q, text: editQText, type: editQType, difficulty: editQDifficulty, score: editQScore,
              ...(editQType === "MCQ"
                ? { options: editQOptions, correctAnswer: editQCorrectAnswer, correctAnswers: undefined }
                : editQType === "MultipleChoice"
                  ? { options: editQOptions, correctAnswers: editQCorrectAnswers, correctAnswer: undefined }
                  : { options: undefined, correctAnswer: undefined, correctAnswers: undefined }),
              ...(editQType === "Coding" ? { codeTemplate: editQCodeTemplate } : { codeTemplate: undefined }),
            } : q) }
        : s
    ));
    setEditingQ(null);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === "section") {
      // If existing section on backend, delete it there first
      if (isEditMode && isUUID(deleteTarget.id)) {
        const sectionUrl = isAdmin ? ENDPOINTS.ADMIN.PRACTICE_SECTION(deleteTarget.id) : ENDPOINTS.HR.SECTION(deleteTarget.id);
        try { await api.delete(sectionUrl); } catch { /* local state still updated */ }
      }
      setSections(prev => prev.filter(s => s.id !== deleteTarget.id));
    } else if (deleteTarget.sectionId) {
      // If existing question on backend, delete it there first
      if (isEditMode && isUUID(deleteTarget.id) && isUUID(deleteTarget.sectionId)) {
        const qUrl = isAdmin
          ? `${ENDPOINTS.ADMIN.PRACTICE_QUESTIONS(deleteTarget.sectionId)}/${deleteTarget.id}`
          : `${ENDPOINTS.HR.QUESTIONS(deleteTarget.sectionId)}/${deleteTarget.id}`;
        try { await api.delete(qUrl); } catch { /* local state still updated */ }
      }
      setSections(prev => prev.map(s => s.id === deleteTarget.sectionId ? { ...s, questions: s.questions.filter(q => q.id !== deleteTarget.id) } : s));
    }
    setDeleteTarget(null);
  };

  const totalQuestions = sections.reduce((n, s) => n + s.questions.length, 0);
  const totalWeight    = sections.reduce((sum, s) => sum + s.weight, 0);
  const weightOk       = totalWeight === 100;

  if (published) {
    return (
      <div className={`${styles.successPage} ${isAdmin ? styles.adminMode : ""}`}>
        <div className={styles.successCard}>
          <div className={styles.successIconWrap}><CheckIcon size={32} className={styles.successIcon} /></div>
          <h1 className={styles.successTitle}>Assessment Published!</h1>
          <p className={styles.successSub}>"{assessmentName}" is now live and can be linked to campaigns.</p>
          <div className={styles.successBtns}>
            <button onClick={() => navigate(backHref)} className={styles.primaryBtn}>View All Assessments</button>
            <button onClick={() => { setPublished(false); setStep(1); setAssessmentName(""); setSections([]); }} className={styles.outlineBtn}>Create Another</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.builderPage} ${isAdmin ? styles.adminMode : ""}`}>

      {/* ── Top bar ───────────────────────────────────────────── */}
      <div className={styles.topBar}>
        <div className={styles.topBarInner}>
          <Link to={backHref} className={styles.backLink}><ArrowLeftIcon size={16} /> Back to Assessments</Link>
          <div className={styles.topBarMain}>
            <div className={styles.topBarLeft}>
              <h1 className={styles.builderTitle}>{pageTitle}{assessmentName ? ` — ${assessmentName}` : ""}</h1>
              <p className={styles.autoSaved}>{savedMsg || (isEditMode ? "Editing existing assessment" : "Create and publish when ready")}</p>
            </div>
            <div className={styles.topBarActions}>
              <button onClick={handleSaveDraft} className={styles.saveDraftBtn}>Save Draft</button>
              {/* <button onClick={handlePublish} className={styles.publishBtn}>{isEditMode ? "Save & Publish" : "Publish"}</button> */}
            </div>
          </div>

          {/* Step progress */}
          <div className={styles.stepBar}>
            {STEPS.map((s, i) => (
              <div key={s.id} className={styles.stepWrap}>
                <button className={styles.stepBtn}>
                  <div className={`${styles.stepCircle} ${step >= s.id ? styles.stepCircleActive : styles.stepCircleIdle}`}>
                    {step > s.id ? <CheckIcon size={16} /> : s.id}
                  </div>
                  <span className={`${styles.stepName} ${step >= s.id ? styles.stepNameActive : ""}`}>{s.name}</span>
                </button>
                {i < STEPS.length - 1 && <div className={`${styles.stepLine} ${step > s.id ? styles.stepLineActive : ""}`} />}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Content ───────────────────────────────────────────── */}
      <div className={styles.content}>

        {/* ═══ Step 1: Basic Info ═══════════════════════════════ */}
        {step === 1 && (
          <div className={styles.card}>
            <div className={styles.cardTitleRow}>
              <h2 className={styles.cardTitle}>Basic Information</h2>
              {!isAdmin && (
                <button onClick={() => setShowFullExam(true)} className={styles.importExamBtn}>
                  <UploadIcon size={16} /> Import Full Exam
                </button>
              )}
            </div>
            <div className={styles.form}>
              <div className={styles.field}>
                <label className={styles.label}>Assessment Name *</label>
                <input type="text" value={assessmentName} onChange={e => { setAssessmentName(e.target.value); setDraftErrors(p => ({ ...p, name: undefined })); }} placeholder="e.g., Frontend Developer Assessment" className={`${styles.input} ${draftErrors.name ? styles.inputError : ""}`} autoFocus />
                {draftErrors.name && <p className={styles.fieldError}>{draftErrors.name}</p>}
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Description *</label>
                <textarea rows={3} value={description} onChange={e => { setDescription(e.target.value); setDraftErrors(p => ({ ...p, description: undefined })); }} placeholder="Brief description of this assessment" className={`${styles.textarea} ${draftErrors.description ? styles.inputError : ""}`} />
                {draftErrors.description && <p className={styles.fieldError}>{draftErrors.description}</p>}
              </div>
              <div className={styles.twoCol}>
                <div className={styles.field}>
                  <label className={styles.label}>Duration (minutes) *</label>
                  <input type="number" value={duration} onChange={e => { setDuration(Number(e.target.value)); setDraftErrors(p => ({ ...p, duration: undefined })); }} className={`${styles.input} ${draftErrors.duration ? styles.inputError : ""}`} min={15} />
                  {draftErrors.duration && <p className={styles.fieldError}>{draftErrors.duration}</p>}
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Difficulty</label>
                  <select value={difficulty} onChange={e => setDifficulty(e.target.value)} className={styles.select}>
                    <option>Easy</option><option>Medium</option><option>Hard</option>
                  </select>
                </div>
              </div>
              <div className={styles.field}>
                <label className={styles.label} style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={isAdaptive}
                    onChange={e => setIsAdaptive(e.target.checked)}
                    style={{ width: 16, height: 16, accentColor: "#6366f1", cursor: "pointer" }}
                  />
                  Enable Adaptive Testing
                </label>
                <p style={{ fontSize: "0.8rem", color: "#64748b", marginTop: "0.25rem" }}>
                  When enabled, questions are served one at a time based on candidate performance (correct → harder, wrong → easier).
                  Works with <strong>SingleChoice (MCQ)</strong> questions only.
                </p>
              </div>
            </div>
            <div className={styles.cardFooter}>
              <button onClick={() => {
                const errs: typeof draftErrors = {};
                if (!assessmentName.trim()) errs.name        = "Assessment name is required";
                if (!description.trim())    errs.description = "Description is required";
                if (!duration || duration < 15) errs.duration = "Duration must be at least 15 minutes";
                if (Object.keys(errs).length) { setDraftErrors(errs); return; }
                setDraftErrors({});
                setStep(2);
              }} className={styles.nextBtn}>Continue</button>
            </div>
          </div>
        )}

        {/* ═══ Step 2: Sections ════════════════════════════════ */}
        {step === 2 && (
          <div className={styles.stepContent}>
            <div className={styles.card}>
              <div className={styles.cardTitleRow}>
                <h2 className={styles.cardTitle}>Assessment Sections</h2>
              </div>

              {/* 4 section-type add buttons */}
              <div className={styles.addSectionBtns}>
                <button className={styles.sectionTypeBtn} onClick={() => addSection({ name: "Technical Skills", type: "Technical" })}>
                  <span className={styles.sectionTypeBtnIcon}>⚙</span>
                  <span className={styles.sectionTypeBtnLabel}>Technical Skills</span>
                  <span className={styles.sectionTypeBtnSub}>Frameworks, tools, domain knowledge</span>
                </button>
                <button className={styles.sectionTypeBtn} onClick={() => addSection({ name: "Coding Challenge", type: "Technical" })}>
                  <span className={`${styles.sectionTypeBtnIcon} ${styles.sectionTypeBtnIconMono}`}>&lt;/&gt;</span>
                  <span className={styles.sectionTypeBtnLabel}>Coding Challenge</span>
                  <span className={styles.sectionTypeBtnSub}>Programming problems & algorithms</span>
                </button>
                <button className={styles.sectionTypeBtn} onClick={() => addSection({ name: "Soft Skills", type: "SoftSkills" })}>
                  <span className={styles.sectionTypeBtnIcon}>💬</span>
                  <span className={styles.sectionTypeBtnLabel}>Soft Skills</span>
                  <span className={styles.sectionTypeBtnSub}>Communication & teamwork</span>
                </button>
                <button className={styles.sectionTypeBtn} onClick={() => addSection({ name: "Behavioral", type: "SoftSkills" })}>
                  <span className={styles.sectionTypeBtnIcon}>🧠</span>
                  <span className={styles.sectionTypeBtnLabel}>Behavioral</span>
                  <span className={styles.sectionTypeBtnSub}>Situational & culture-fit questions</span>
                </button>
              </div>

              {/* Flat section list */}
              {sections.length === 0 ? (
                <div className={styles.emptyState}>
                  <div className={styles.emptyIcon}><FileTextIcon size={32} className={styles.emptyIconInner} /></div>
                  <p className={styles.emptyText}>No sections yet</p>
                  <p className={styles.emptySub}>Click one of the buttons above to add your first section</p>
                </div>
              ) : (
                <div className={styles.flatSectionList}>
                  {sections.map(s => (
                    <div key={s.id} className={styles.flatSectionCard}>
                      <div className={styles.flatSectionHeader}>
                        <span className={normType(s.type) === "Technical" ? styles.techBadge : styles.softBadge}>
                          {normType(s.type) === "Technical" ? "Technical" : "Soft Skills"}
                        </span>
                        <input
                          type="text" value={s.name}
                          onChange={e => updateSectionName(s.id, e.target.value)}
                          className={styles.sectionNameInput}
                        />
                        <span className={styles.flatSectionQCount}>{s.questions.length} questions</span>
                        <button className={styles.iconBtnSmDanger} onClick={() => setDeleteTarget({ type: "section", id: s.id })}><TrashIcon /></button>
                      </div>
                      <div className={styles.weightSliderRow}>
                        <span className={styles.weightLabel}>Weight</span>
                        <input type="range" min={1} max={100} step={5} value={s.weight} onChange={e => updateSectionWeight(s.id, Number(e.target.value))} className={styles.weightSlider} />
                        <input
                          type="number" min={1} max={100}
                          value={s.weight}
                          onChange={e => updateSectionWeight(s.id, Number(e.target.value))}
                          style={{ width: 50, padding: "2px 4px", border: "1px solid var(--zinc-300)", borderRadius: 4, fontSize: "0.75rem", textAlign: "right", color: "var(--zinc-700)" }}
                        />
                        <span className={styles.weightPct}>%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Weight total indicator */}
              {sections.length > 0 && (
                <div className={styles.weightTotalBar}>
                  <span className={styles.weightTotalLabel}>Total section weight:</span>
                  <span className={
                    totalWeight === 100 ? styles.weightTotalOk :
                    totalWeight > 100   ? styles.weightTotalOver : styles.weightTotalLow
                  }>
                    {totalWeight}% / 100%
                    {totalWeight < 100 && ` — add ${100 - totalWeight}% more`}
                    {totalWeight > 100 && ` — ${totalWeight - 100}% over limit`}
                  </span>
                </div>
              )}
            </div>
            <div className={styles.navBtns}>
              <button onClick={() => setStep(1)} className={styles.backBtn}>Back</button>
              <button onClick={() => setStep(3)} disabled={sections.length === 0} className={styles.nextBtn}>Continue</button>
            </div>
          </div>
        )}

        {/* ═══ Step 3: Questions ═══════════════════════════════ */}
        {step === 3 && (
          <div className={styles.stepContent}>
            {sections.map(s => (
              <div key={s.id} className={styles.card}>
                <div className={styles.cardTitleRow}>
                  <div className={styles.sectionCardTitleGroup}>
                    <span className={normType(s.type) === "Technical" ? styles.techBadge : styles.softBadge}>
                      {normType(s.type) === "Technical" ? "Technical" : "Soft Skills"}
                    </span>
                    <h3 className={styles.sectionCardTitle}>{s.name}</h3>
                  </div>
                  <div className={styles.sectionCardActions}>
                    {!isAdmin && <button onClick={() => openPDFImport(s.id)} className={styles.importPDFBtn}><UploadIcon size={16} /> Import PDF</button>}
                    <button onClick={() => openNewQModal(s.id)} className={styles.createNewQBtn}><PlusIcon size={16} /> Add Question</button>
                  </div>
                </div>

                {s.questions.length === 0 ? (
                  <div className={styles.emptyDashed}>
                    <p className={styles.emptyDashedText}>No questions yet</p>
                    <p className={styles.emptyDashedSub}>Import from PDF or add questions manually</p>
                  </div>
                ) : (
                  <div className={styles.questionList}>
                    {s.questions.map((q, idx) => (
                      <div key={q.id} className={styles.questionRow}>
                        <div className={styles.gripHandle}><GripIcon /></div>
                        <div className={styles.questionBody}>
                          <div className={styles.questionMeta}>
                            <span className={styles.qNum}>Q{idx + 1}</span>
                            <span className={styles.qTypeBadge}>{q.type}</span>
                            <span className={`${styles.qDiffBadge} ${q.difficulty === "Hard" ? styles.diffHard : q.difficulty === "Easy" ? styles.diffEasy : styles.diffMedium}`}>{q.difficulty}</span>
                            <span className={styles.scoreBadge}>{q.score} pts</span>
                            {isAdaptiveIncompatible(q.type, isAdaptive) && (
                              <span style={{ background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", borderRadius: 4, padding: "1px 6px", fontSize: "0.7rem", fontWeight: 500, whiteSpace: "nowrap" }}>
                                ⚠ Not allowed in adaptive mode
                              </span>
                            )}
                          </div>
                          <p className={styles.questionText}>{q.text}</p>

                          {/* MCQ answer options */}
                          {q.type === "MCQ" && q.options && q.options.some(o => o.trim()) && (
                            <div className={styles.answerOptions}>
                              {q.options.map((opt, oi) => (
                                opt.trim() ? (
                                  <div key={oi} className={`${styles.answerOption} ${oi === q.correctAnswer ? styles.answerOptionCorrect : ""}`}>
                                    <span className={styles.optionLabel}>{String.fromCharCode(65 + oi)}</span>
                                    <span className={styles.optionText}>{opt}</span>
                                    {oi === q.correctAnswer && <span className={styles.correctTag}>✓ Correct</span>}
                                  </div>
                                ) : null
                              ))}
                            </div>
                          )}

                          {/* Coding template */}
                          {q.type === "Coding" && q.codeTemplate && (
                            <pre className={styles.codeBlock}>{q.codeTemplate}</pre>
                          )}
                        </div>
                        <div className={styles.questionActions}>
                          <button className={styles.iconBtnSm} onClick={() => openEditQModal(q, s.id)}><EditSmIcon /></button>
                          <button className={styles.iconBtnSmDanger} onClick={() => setDeleteTarget({ type: "question", id: q.id, sectionId: s.id })}><TrashIcon /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className={styles.navBtns}>
              <button onClick={() => setStep(2)} className={styles.backBtn}>Back</button>
              <button onClick={() => setStep(4)} className={styles.nextBtn}>Review</button>
            </div>
          </div>
        )}

        {/* ═══ Step 4: Review ══════════════════════════════════ */}
        {step === 4 && (
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Review & Publish</h2>
            <div className={styles.reviewBody}>
              <div className={styles.reviewRow}>
                <span className={styles.reviewLabel}>Assessment Name</span>
                <span className={styles.reviewVal}>{assessmentName}</span>
              </div>
              <div className={styles.reviewRow}>
                <span className={styles.reviewLabel}>Duration</span>
                <span className={styles.reviewVal}>{duration} minutes</span>
              </div>
              <div className={styles.reviewRow}>
                <span className={styles.reviewLabel}>Difficulty</span>
                <span className={styles.reviewVal}>{difficulty}</span>
              </div>
            </div>

            <div className={styles.reviewSections}>
              <h3 className={styles.reviewSectionTitle}>Structure</h3>
              {sections.map(s => (
                <div key={s.id} className={styles.reviewSectionRow}>
                  <span className={styles.reviewSectionName}>{s.name}</span>
                  <span className={styles.reviewSectionMeta}>{s.questions.length} questions · {s.weight}%</span>
                </div>
              ))}
            </div>

            <div className={styles.reviewStats}>
              <div className={styles.reviewStat}><div className={styles.reviewStatNum}>{totalQuestions}</div><div className={styles.reviewStatLabel}>Total Questions</div></div>
              <div className={styles.reviewStat}><div className={styles.reviewStatNum}>{sections.length}</div><div className={styles.reviewStatLabel}>Sections</div></div>
              <div className={styles.reviewStat}><div className={styles.reviewStatNum}>{duration} min</div><div className={styles.reviewStatLabel}>Duration</div></div>
            </div>

            {totalQuestions === 0 && (
              <div className={styles.warningBanner}>⚠ No questions added yet. Add questions before publishing.</div>
            )}
            {totalQuestions > 0 && sections.some(s => s.questions.length === 0) && (
              <div className={styles.warningBanner}>
                ⚠ The following sections have no questions:&nbsp;
                <strong>{sections.filter(s => s.questions.length === 0).map(s => s.name).join(", ")}</strong>.
                &nbsp;Each section must have at least one question.
              </div>
            )}
            {sections.length > 0 && !weightOk && (
              <div className={styles.warningBanner}>
                ⚠ Section weights must total exactly 100%.&nbsp;
                Current total: <strong>{totalWeight}%</strong>
                {totalWeight < 100
                  ? ` — add ${100 - totalWeight}% more across your sections.`
                  : ` — reduce by ${totalWeight - 100}%.`}
                &nbsp;Go back to <em>Sections</em> to adjust weights.
              </div>
            )}
            {isAdaptive && sections.some(s => s.questions.some(q => q.type !== "MCQ")) && (
              <div className={styles.warningBanner}>
                ⚠ Adaptive assessments only support <strong>Single Choice (MCQ)</strong> questions.
                &nbsp;Remove or change non-MCQ questions before publishing, or disable adaptive mode.
              </div>
            )}

            {publishErrors && (
              <div className={styles.errorBanner}>
                <strong>Cannot publish — fix the following:</strong>
                {publishErrors.length === 1 ? (
                  <span> {publishErrors[0]}</span>
                ) : (
                  <ul className={styles.errorList}>
                    {publishErrors.map((err, i) => <li key={i}>{err}</li>)}
                  </ul>
                )}
              </div>
            )}

            <div className={styles.reviewFooter}>
              <button onClick={() => { setStep(3); setPublishErrors(null); }} className={styles.backBtn}>Back</button>
              <div className={styles.reviewFooterRight}>
                <button onClick={handleSaveDraft} className={styles.saveDraftBtn}>Save Draft</button>
                <button
                  onClick={handlePublish}
                  disabled={
                    totalQuestions === 0 ||
                    sections.some(s => s.questions.length === 0) ||
                    !weightOk ||
                    (isAdaptive && sections.some(s => s.questions.some(q => q.type !== "MCQ")))
                  }
                  className={styles.publishBtn}
                >
                  Publish Assessment
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ═══ PDF Import Modal ════════════════════════════════════ */}
      {showPDFImport && (
        <div className={styles.modalBackdrop}>
          <div className={styles.bigModal}>
            <div className={styles.modalHeader}>
              <div><h2 className={styles.modalTitle}>Import Questions from PDF</h2><p className={styles.modalSub}>Upload a PDF file to extract questions</p></div>
              <button onClick={() => { setShowPDFImport(false); setExtractedQs([]); setSelectedExtracted([]); }} className={styles.closeBtn}><XIcon size={20} /></button>
            </div>

            <div className={styles.modalBody}>
              {extractedQs.length === 0 ? (
                <div className={styles.uploadCenter}>
                  {pdfLoading ? (
                    <><Spinner /><p className={styles.loadingText}>Processing PDF...</p><p className={styles.loadingSub}>Extracting questions from your document</p></>
                  ) : (
                    <>
                      <div className={styles.uploadIconWrap}><UploadIcon size={32} className={styles.uploadIconBlue} /></div>
                      <h3 className={styles.uploadTitle}>Upload a PDF file</h3>
                      <p className={styles.uploadDesc}>Upload a PDF containing questions and we'll automatically extract them for you to review</p>
                      <label className={styles.choosePDFBtn}>
                        <input type="file" accept=".pdf" onChange={handlePDFUpload} className={styles.hiddenInput} />
                        Choose PDF File
                      </label>
                    </>
                  )}
                </div>
              ) : (
                <div className={styles.extractedList}>
                  <div className={styles.extractedBanner}>Successfully extracted {extractedQs.length} questions. Review and select questions to import.</div>
                  {extractedQs.map(q => (
                    <label key={q.id} className={`${styles.extractedItem} ${selectedExtracted.includes(q.id) ? styles.extractedItemSelected : ""}`}>
                      <input type="checkbox" checked={selectedExtracted.includes(q.id)} onChange={e => setSelectedExtracted(e.target.checked ? [...selectedExtracted, q.id] : selectedExtracted.filter(i => i !== q.id))} className={styles.extractedCheckbox} />
                      <div className={styles.extractedBody}>
                        <p className={styles.extractedText}>{q.text}</p>
                        <div className={styles.extractedTags}>
                          <span className={styles.qTypeBadge}>{q.type}</span>
                          <span className={`${styles.qDiffBadge} ${styles.diffMedium}`}>{q.difficulty}</span>
                          <span className={styles.scoreBadge}>{q.score} points</span>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {extractedQs.length > 0 && (
              <div className={styles.modalFooter}>
                <span className={styles.selectedCount}>{selectedExtracted.length} question{selectedExtracted.length !== 1 ? "s" : ""} selected</span>
                <div className={styles.modalFooterBtns}>
                  <button onClick={() => { setShowPDFImport(false); setExtractedQs([]); setSelectedExtracted([]); }} className={styles.cancelBtn}>Cancel</button>
                  <button onClick={importExtractedQs} disabled={selectedExtracted.length === 0} className={styles.importBtn}>Import ({selectedExtracted.length})</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══ Full Exam Import Modal ══════════════════════════════ */}
      {showFullExam && (
        <div className={styles.modalBackdrop}>
          <div className={styles.bigModal}>
            <div className={styles.modalHeader}>
              <div><h2 className={styles.modalTitle}>Import Full Exam</h2><p className={styles.modalSub}>Upload a PDF or document containing a complete assessment structure</p></div>
              <button onClick={() => { setShowFullExam(false); setExtractedExam(null); }} className={styles.closeBtn}><XIcon size={20} /></button>
            </div>

            <div className={styles.modalBody}>
              {!extractedExam ? (
                <div className={styles.uploadCenter}>
                  {fullExamLoading ? (
                    <><Spinner /><p className={styles.loadingText}>Processing document...</p><p className={styles.loadingSub}>Extracting sections, questions, and structure</p></>
                  ) : (
                    <>
                      <div className={`${styles.uploadIconWrap} ${styles.uploadIconWrapIndigo}`}><FileTextIcon size={40} className={styles.uploadIconIndigo} /></div>
                      <h3 className={styles.uploadTitle}>Upload Full Exam Document</h3>
                      <p className={styles.uploadDesc}>Upload a PDF or document containing your complete exam. We'll extract all sections, questions, and metadata automatically.</p>
                      <label className={styles.chooseDocBtn}>
                        <input type="file" accept=".pdf,.doc,.docx" onChange={handleFullExamUpload} className={styles.hiddenInput} />
                        Choose Document
                      </label>
                      <p className={styles.uploadHint}>Supports PDF, DOC, and DOCX files</p>
                    </>
                  )}
                </div>
              ) : (
                <div className={styles.extractedExam}>
                  <div className={styles.extractedBanner}>
                    Successfully extracted {extractedExam.sections.length} sections with {extractedExam.sections.reduce((n, s) => n + s.questions.length, 0)} total questions. Review and customize before importing.
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Assessment Name</label>
                    <input type="text" value={extractedExam.name} onChange={e => setExtractedExam({ ...extractedExam, name: e.target.value })} className={`${styles.input} ${styles.indigoFocus}`} />
                  </div>
                  {extractedExam.sections.map((s, si) => (
                    <div key={s.id} className={styles.examSection}>
                      <div className={styles.examSectionHeader}>
                        <div><h4 className={styles.examSectionName}>{s.name}</h4><p className={styles.examSectionMeta}>Weight: {s.weight}% · {s.questions.length} questions</p></div>
                        <span className={styles.examSectionNum}>Section {si + 1}</span>
                      </div>
                      <div className={styles.examQList}>
                        {s.questions.map((q, qi) => (
                          <div key={q.id} className={styles.examQRow}>
                            <span className={styles.examQNum}>Q{qi + 1}.</span>
                            <div>
                              <p className={styles.examQText}>{q.text}</p>
                              <div className={styles.extractedTags}>
                                <span className={styles.qTypeBadge}>{q.type}</span>
                                <span className={`${styles.qDiffBadge} ${styles.diffMedium}`}>{q.difficulty}</span>
                                <span className={styles.scoreBadge}>{q.score} pts</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {extractedExam && (
              <div className={styles.modalFooter}>
                <div />
                <div className={styles.modalFooterBtns}>
                  <button onClick={() => { setShowFullExam(false); setExtractedExam(null); }} className={styles.cancelBtn}>Cancel</button>
                  <button onClick={importFullExam} className={styles.importBtn}>Import Exam</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══ New Question Modal ══════════════════════════════════ */}
      {showNewQ && (
        <div className={styles.modalBackdrop}>
          <div className={styles.smModal}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>Add New Question</h2>
              <button onClick={() => setShowNewQ(false)} className={styles.closeBtn}><XIcon size={20} /></button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.form}>
                <div className={styles.field}><label className={styles.label}>Question Text *</label><textarea rows={3} value={newQText} onChange={e => setNewQText(e.target.value)} placeholder="Enter your question..." className={styles.textarea} autoFocus /></div>
                <div className={styles.twoCol}>
                  <div className={styles.field}><label className={styles.label}>Question Type</label>
                    <select value={newQType} onChange={e => { setNewQType(e.target.value); setNewQOptions(["","","",""]); setNewQCorrectAnswer(0); setNewQCorrectAnswers([]); setNewQCodeTemplate(""); }} className={styles.select}>
                      <option value="MCQ">Single Choice</option>
                      <option value="MultipleChoice">Multiple Choice</option>
                      <option value="Scenario">Scenario (manual grading)</option>
                      <option value="Open Ended">Open Ended (manual grading)</option>
                      <option value="Coding">Coding (manual grading)</option>
                    </select>
                  </div>
                  <div className={styles.field}><label className={styles.label}>Difficulty</label>
                    <select value={newQDifficulty} onChange={e => setNewQDifficulty(e.target.value)} className={styles.select}>
                      <option>Easy</option><option>Medium</option><option>Hard</option>
                    </select>
                  </div>
                </div>
                <div className={styles.field}><label className={styles.label}>Score Points</label><input type="number" value={newQScore} onChange={e => setNewQScore(Number(e.target.value))} className={styles.input} min={1} /></div>

                {/* Answer options — Single Choice (radio) or Multiple Choice (checkbox) */}
                {(newQType === "MCQ" || newQType === "MultipleChoice") && (
                  <div className={styles.field}>
                    <label className={styles.label}>Answer Options</label>
                    {newQType === "MultipleChoice" && (
                      <p style={{ fontSize: "0.78rem", color: "#6366f1", marginBottom: "0.5rem" }}>
                        Check all options that should be correct answers
                      </p>
                    )}
                    <div className={styles.mcqOptionsList}>
                      {newQOptions.map((opt, i) => {
                        const isCorrSingle = newQCorrectAnswer === i;
                        const isCorrMulti = newQCorrectAnswers.includes(i);
                        return (
                          <div key={i} className={styles.mcqOptionRow}>
                            <input
                              type={newQType === "MultipleChoice" ? "checkbox" : "radio"}
                              name="newCorrect"
                              checked={newQType === "MultipleChoice" ? isCorrMulti : isCorrSingle}
                              onChange={() => {
                                if (newQType === "MultipleChoice") {
                                  setNewQCorrectAnswers(prev =>
                                    prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]
                                  );
                                } else {
                                  setNewQCorrectAnswer(i);
                                }
                              }}
                              className={styles.radioInput}
                              title={newQType === "MultipleChoice" ? "Mark as correct answer (multiple allowed)" : "Mark as correct answer"}
                            />
                            <span className={styles.optionLetter}>{String.fromCharCode(65 + i)}</span>
                            <input
                              type="text" value={opt} placeholder={`Option ${String.fromCharCode(65 + i)}`}
                              onChange={e => { const o = [...newQOptions]; o[i] = e.target.value; setNewQOptions(o); }}
                              className={styles.optionInput}
                            />
                            {(newQType === "MultipleChoice" ? isCorrMulti : isCorrSingle) && <span className={styles.correctTag}>✓</span>}
                          </div>
                        );
                      })}
                      <p className={styles.optionHint}>
                        {newQType === "MultipleChoice"
                          ? "Check all boxes next to correct answers (candidates must select all of them)."
                          : "Select the radio button next to the correct answer."}
                      </p>
                    </div>
                  </div>
                )}

                {/* Coding template */}
                {newQType === "Coding" && (
                  <div className={styles.field}>
                    <label className={styles.label}>Starter Code / Template (optional)</label>
                    <textarea rows={5} value={newQCodeTemplate} onChange={e => setNewQCodeTemplate(e.target.value)} placeholder={"// Write starter code here\nfunction solution() {\n  \n}"} className={`${styles.textarea} ${styles.codeTextarea}`} spellCheck={false} />
                  </div>
                )}

                {/* Manual grading notice for text-type questions */}
                {(newQType === "Scenario" || newQType === "Open Ended" || newQType === "Coding") && (
                  <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 8, padding: "0.75rem 1rem", fontSize: "0.8rem", color: "#92400e" }}>
                    📝 <strong>Manual grading required.</strong> Candidates will type their answer. HR will review each response and assign a score after submission.
                  </div>
                )}
              </div>
            </div>
            <div className={styles.modalFooter}>
              <div />
              <div className={styles.modalFooterBtns}>
                <button onClick={() => setShowNewQ(false)} className={styles.cancelBtn}>Cancel</button>
                <button onClick={addNewQuestion} disabled={!newQText.trim()} className={styles.importBtn}>Add Question</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══ Edit Question Modal ═════════════════════════════════ */}
      {editingQ && (
        <div className={styles.modalBackdrop}>
          <div className={styles.smModal}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>Edit Question</h2>
              <button onClick={() => setEditingQ(null)} className={styles.closeBtn}><XIcon size={20} /></button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.form}>
                <div className={styles.field}><label className={styles.label}>Question Text *</label><textarea rows={3} value={editQText} onChange={e => setEditQText(e.target.value)} className={styles.textarea} autoFocus /></div>
                <div className={styles.twoCol}>
                  <div className={styles.field}><label className={styles.label}>Question Type</label>
                    <select value={editQType} onChange={e => { setEditQType(e.target.value); setEditQOptions(["","","",""]); setEditQCorrectAnswer(0); setEditQCorrectAnswers([]); setEditQCodeTemplate(""); }} className={styles.select}>
                      <option value="MCQ">Single Choice</option>
                      <option value="MultipleChoice">Multiple Choice</option>
                      <option value="Scenario">Scenario (manual grading)</option>
                      <option value="Open Ended">Open Ended (manual grading)</option>
                      <option value="Coding">Coding (manual grading)</option>
                    </select>
                  </div>
                  <div className={styles.field}><label className={styles.label}>Difficulty</label>
                    <select value={editQDifficulty} onChange={e => setEditQDifficulty(e.target.value)} className={styles.select}>
                      <option>Easy</option><option>Medium</option><option>Hard</option>
                    </select>
                  </div>
                </div>
                <div className={styles.field}><label className={styles.label}>Score Points</label><input type="number" value={editQScore} onChange={e => setEditQScore(Number(e.target.value))} className={styles.input} min={1} /></div>

                {/* Answer options — Single Choice (radio) or Multiple Choice (checkbox) */}
                {(editQType === "MCQ" || editQType === "MultipleChoice") && (
                  <div className={styles.field}>
                    <label className={styles.label}>Answer Options</label>
                    {editQType === "MultipleChoice" && (
                      <p style={{ fontSize: "0.78rem", color: "#6366f1", marginBottom: "0.5rem" }}>
                        Check all options that should be correct answers
                      </p>
                    )}
                    <div className={styles.mcqOptionsList}>
                      {editQOptions.map((opt, i) => {
                        const isCorrSingle = editQCorrectAnswer === i;
                        const isCorrMulti = editQCorrectAnswers.includes(i);
                        return (
                          <div key={i} className={styles.mcqOptionRow}>
                            <input
                              type={editQType === "MultipleChoice" ? "checkbox" : "radio"}
                              name="editCorrect"
                              checked={editQType === "MultipleChoice" ? isCorrMulti : isCorrSingle}
                              onChange={() => {
                                if (editQType === "MultipleChoice") {
                                  setEditQCorrectAnswers(prev =>
                                    prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]
                                  );
                                } else {
                                  setEditQCorrectAnswer(i);
                                }
                              }}
                              className={styles.radioInput}
                              title={editQType === "MultipleChoice" ? "Mark as correct answer (multiple allowed)" : "Mark as correct answer"}
                            />
                            <span className={styles.optionLetter}>{String.fromCharCode(65 + i)}</span>
                            <input
                              type="text" value={opt} placeholder={`Option ${String.fromCharCode(65 + i)}`}
                              onChange={e => { const o = [...editQOptions]; o[i] = e.target.value; setEditQOptions(o); }}
                              className={styles.optionInput}
                            />
                            {(editQType === "MultipleChoice" ? isCorrMulti : isCorrSingle) && <span className={styles.correctTag}>✓</span>}
                          </div>
                        );
                      })}
                      <p className={styles.optionHint}>
                        {editQType === "MultipleChoice"
                          ? "Check all boxes next to correct answers (candidates must select all of them)."
                          : "Select the radio button next to the correct answer."}
                      </p>
                    </div>
                  </div>
                )}

                {/* Coding template */}
                {editQType === "Coding" && (
                  <div className={styles.field}>
                    <label className={styles.label}>Starter Code / Template (optional)</label>
                    <textarea rows={5} value={editQCodeTemplate} onChange={e => setEditQCodeTemplate(e.target.value)} placeholder={"// Write starter code here\nfunction solution() {\n  \n}"} className={`${styles.textarea} ${styles.codeTextarea}`} spellCheck={false} />
                  </div>
                )}

                {/* Manual grading notice for text-type questions */}
                {(editQType === "Scenario" || editQType === "Open Ended" || editQType === "Coding") && (
                  <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 8, padding: "0.75rem 1rem", fontSize: "0.8rem", color: "#92400e" }}>
                    📝 <strong>Manual grading required.</strong> Candidates will type their answer. HR will review each response and assign a score after submission.
                  </div>
                )}
              </div>
            </div>
            <div className={styles.modalFooter}>
              <div />
              <div className={styles.modalFooterBtns}>
                <button onClick={() => setEditingQ(null)} className={styles.cancelBtn}>Cancel</button>
                <button onClick={saveEditQuestion} disabled={!editQText.trim()} className={styles.importBtn}>Save Changes</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══ Delete Confirm Modal ════════════════════════════════ */}
      {deleteTarget && (
        <div className={styles.modalBackdrop}>
          <div className={styles.smModal}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>Confirm Delete</h2>
              <button onClick={() => setDeleteTarget(null)} className={styles.closeBtn}><XIcon size={20} /></button>
            </div>
            <div className={styles.modalBody}>
              <p className={styles.deleteText}>
                Are you sure you want to delete this {deleteTarget.type}?
                {deleteTarget.type === "section" && " All questions inside it will also be removed."}
                {" "}This action cannot be undone.
              </p>
            </div>
            <div className={styles.modalFooter}>
              <div />
              <div className={styles.modalFooterBtns}>
                <button onClick={() => setDeleteTarget(null)} className={styles.cancelBtn}>Cancel</button>
                <button onClick={handleDeleteConfirm} className={styles.deleteConfirmBtn}>Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

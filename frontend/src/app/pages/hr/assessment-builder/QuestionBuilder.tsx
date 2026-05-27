import { useState } from "react";
import {
  Plus,
  ArrowRight,
  ArrowLeft,
  Edit,
  Trash2,
  Copy,
  ChevronDown,
  ChevronRight,
  Save,
  X,
  Image as ImageIcon,
  Code,
} from "lucide-react";
import { Section, Question } from "../AssessmentBuilder";

interface QuestionBuilderProps {
  sections: Section[];
  updateSections: (sections: Section[]) => void;
  onNext: () => void;
  onPrev: () => void;
}

interface QuestionModalProps {
  section: Section;
  question?: Question;
  onSave: (question: Question) => void;
  onClose: () => void;
}

function QuestionModal({
  section,
  question,
  onSave,
  onClose,
}: QuestionModalProps) {
  const [formData, setFormData] = useState<Omit<Question, "id">>({
    text: question?.text || "",
    type: question?.type || "mcq-single",
    options: question?.options || ["", "", "", ""],
    correctAnswers: question?.correctAnswers || [],
    score: question?.score || 10,
    difficulty: question?.difficulty || section.difficulty,
    imageUrl: question?.imageUrl || "",
    codeSnippet: question?.codeSnippet || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newQuestion: Question = {
      ...formData,
      id: question?.id || `q-${Date.now()}`,
    };
    onSave(newQuestion);
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const addOption = () => {
    setFormData({ ...formData, options: [...formData.options, ""] });
  };

  const removeOption = (index: number) => {
    const newOptions = formData.options.filter((_, i) => i !== index);
    const newCorrect = formData.correctAnswers.filter((i) => i !== index);
    setFormData({ ...formData, options: newOptions, correctAnswers: newCorrect });
  };

  const toggleCorrectAnswer = (index: number) => {
    if (formData.type === "mcq-single") {
      setFormData({ ...formData, correctAnswers: [index] });
    } else {
      const isSelected = formData.correctAnswers.includes(index);
      const newCorrect = isSelected
        ? formData.correctAnswers.filter((i) => i !== index)
        : [...formData.correctAnswers, index];
      setFormData({ ...formData, correctAnswers: newCorrect });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-zinc-200 px-6 py-4 flex items-center justify-between">
          <h3 className="text-lg text-zinc-900">
            {question ? "Edit Question" : "Add New Question"}
          </h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-zinc-100 rounded transition-colors"
          >
            <X className="w-5 h-5 text-zinc-600" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Question Type */}
          <div>
            <label className="block text-sm text-zinc-700 mb-2">
              Question Type <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: "mcq-single", label: "MCQ (Single)" },
                { value: "mcq-multiple", label: "MCQ (Multiple)" },
                { value: "scenario", label: "Scenario-Based" },
              ].map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      type: type.value as Question["type"],
                      correctAnswers: [],
                    })
                  }
                  className={`px-4 py-2 border rounded-lg text-sm transition-colors ${
                    formData.type === type.value
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-zinc-300 text-zinc-700 hover:bg-zinc-50"
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Question Text */}
          <div>
            <label className="block text-sm text-zinc-700 mb-2">
              Question Text <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.text}
              onChange={(e) => setFormData({ ...formData, text: e.target.value })}
              placeholder="Enter your question..."
              rows={3}
              className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              required
            />
          </div>

          {/* Optional Image URL */}
          <div>
            <label className="block text-sm text-zinc-700 mb-2 flex items-center gap-2">
              <ImageIcon className="w-4 h-4" />
              Image URL (Optional)
            </label>
            <input
              type="url"
              value={formData.imageUrl}
              onChange={(e) =>
                setFormData({ ...formData, imageUrl: e.target.value })
              }
              placeholder="https://example.com/image.png"
              className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Optional Code Snippet */}
          <div>
            <label className="block text-sm text-zinc-700 mb-2 flex items-center gap-2">
              <Code className="w-4 h-4" />
              Code Snippet (Optional)
            </label>
            <textarea
              value={formData.codeSnippet}
              onChange={(e) =>
                setFormData({ ...formData, codeSnippet: e.target.value })
              }
              placeholder="const example = () => { ... }"
              rows={4}
              className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono text-sm"
            />
          </div>

          {/* Answer Options */}
          <div>
            <label className="block text-sm text-zinc-700 mb-2">
              Answer Options <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-zinc-500 mb-3">
              {formData.type === "mcq-single"
                ? "Select one correct answer"
                : "Select all correct answers"}
            </p>
            <div className="space-y-2">
              {formData.options.map((option, index) => (
                <div key={index} className="flex items-start gap-2">
                  <input
                    type={formData.type === "mcq-single" ? "radio" : "checkbox"}
                    checked={formData.correctAnswers.includes(index)}
                    onChange={() => toggleCorrectAnswer(index)}
                    className="mt-3"
                  />
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="flex-1 px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  {formData.options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(index)}
                      className="p-2.5 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {formData.options.length < 6 && (
              <button
                type="button"
                onClick={addOption}
                className="mt-2 flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
              >
                <Plus className="w-4 h-4" />
                Add Option
              </button>
            )}
          </div>

          {/* Score and Difficulty */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-zinc-700 mb-2">
                Score Points
              </label>
              <input
                type="number"
                value={formData.score}
                onChange={(e) =>
                  setFormData({ ...formData, score: parseInt(e.target.value) || 10 })
                }
                min="1"
                className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-700 mb-2">
                Difficulty Level
              </label>
              <select
                value={formData.difficulty}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    difficulty: e.target.value as "easy" | "medium" | "hard",
                  })
                }
                className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-4 border-t border-zinc-200">
            <button
              type="submit"
              disabled={
                !formData.text ||
                formData.options.some((o) => !o) ||
                formData.correctAnswers.length === 0
              }
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {question ? "Update Question" : "Add Question"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface SectionQuestionsProps {
  section: Section;
  onUpdateSection: (section: Section) => void;
}

function SectionQuestions({ section, onUpdateSection }: SectionQuestionsProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  const handleSaveQuestion = (question: Question) => {
    const updatedQuestions = editingQuestion
      ? section.questions.map((q) => (q.id === question.id ? question : q))
      : [...section.questions, question];

    onUpdateSection({ ...section, questions: updatedQuestions });
    setShowModal(false);
    setEditingQuestion(null);
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (confirm("Are you sure you want to delete this question?")) {
      onUpdateSection({
        ...section,
        questions: section.questions.filter((q) => q.id !== questionId),
      });
    }
  };

  const handleDuplicateQuestion = (question: Question) => {
    const duplicated: Question = {
      ...question,
      id: `q-${Date.now()}`,
    };
    onUpdateSection({
      ...section,
      questions: [...section.questions, duplicated],
    });
  };

  return (
    <div className="bg-white rounded-xl border border-zinc-200">
      <div className="flex items-center justify-between p-5 border-b border-zinc-200">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-3 hover:opacity-70 transition-opacity"
        >
          {isExpanded ? (
            <ChevronDown className="w-5 h-5 text-zinc-400" />
          ) : (
            <ChevronRight className="w-5 h-5 text-zinc-400" />
          )}
          <div className="text-left">
            <h3 className="text-zinc-900">{section.name}</h3>
            <p className="text-sm text-zinc-600">
              {section.questions.length} question(s)
            </p>
          </div>
        </button>

        <button
          onClick={() => {
            setEditingQuestion(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Question
        </button>
      </div>

      {isExpanded && (
        <div className="p-5">
          {section.questions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-zinc-600 mb-4">No questions added yet</p>
              <button
                onClick={() => {
                  setEditingQuestion(null);
                  setShowModal(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mx-auto"
              >
                <Plus className="w-4 h-4" />
                Add First Question
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {section.questions.map((question, index) => (
                <div
                  key={question.id}
                  className="border border-zinc-200 rounded-lg p-4 hover:bg-zinc-50 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex items-center justify-center w-7 h-7 rounded bg-zinc-100 text-zinc-700 text-sm mt-1">
                      {index + 1}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <p className="text-zinc-900">{question.text}</p>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            onClick={() => {
                              setEditingQuestion(question);
                              setShowModal(true);
                            }}
                            className="p-1.5 hover:bg-zinc-100 rounded transition-colors"
                          >
                            <Edit className="w-4 h-4 text-zinc-600" />
                          </button>
                          <button
                            onClick={() => handleDuplicateQuestion(question)}
                            className="p-1.5 hover:bg-zinc-100 rounded transition-colors"
                          >
                            <Copy className="w-4 h-4 text-zinc-600" />
                          </button>
                          <button
                            onClick={() => handleDeleteQuestion(question.id)}
                            className="p-1.5 hover:bg-red-50 rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-zinc-600">
                        <span
                          className={`px-2 py-0.5 rounded ${
                            question.type === "mcq-single"
                              ? "bg-blue-50 text-blue-700"
                              : question.type === "mcq-multiple"
                              ? "bg-purple-50 text-purple-700"
                              : "bg-green-50 text-green-700"
                          }`}
                        >
                          {question.type === "mcq-single"
                            ? "Single Choice"
                            : question.type === "mcq-multiple"
                            ? "Multiple Choice"
                            : "Scenario"}
                        </span>
                        <span>{question.score} points</span>
                        <span>·</span>
                        <span className="capitalize">{question.difficulty}</span>
                        <span>·</span>
                        <span>{question.options.length} options</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showModal && (
        <QuestionModal
          section={section}
          question={editingQuestion || undefined}
          onSave={handleSaveQuestion}
          onClose={() => {
            setShowModal(false);
            setEditingQuestion(null);
          }}
        />
      )}
    </div>
  );
}

export default function QuestionBuilder({
  sections,
  updateSections,
  onNext,
  onPrev,
}: QuestionBuilderProps) {
  const handleUpdateSection = (updatedSection: Section) => {
    updateSections(
      sections.map((s) => (s.id === updatedSection.id ? updatedSection : s))
    );
  };

  const totalQuestions = sections.reduce((sum, s) => sum + s.questions.length, 0);
  const allSectionsHaveQuestions = sections.every((s) => s.questions.length > 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl text-zinc-900 mb-2">Question Builder</h2>
        <p className="text-zinc-600">
          Add and manage questions for each section
        </p>
      </div>

      {/* Summary Card */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-blue-900">Total Questions</p>
            <p className="text-2xl text-blue-700 mt-1">{totalQuestions}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-blue-700">
              {sections.filter((s) => s.questions.length > 0).length} of{" "}
              {sections.length} sections ready
            </p>
          </div>
        </div>
      </div>

      {/* Sections */}
      <div className="space-y-4">
        {sections.map((section) => (
          <SectionQuestions
            key={section.id}
            section={section}
            onUpdateSection={handleUpdateSection}
          />
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-4">
        <button
          onClick={onPrev}
          className="flex items-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous Step
        </button>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors">
            <Save className="w-4 h-4" />
            Save Draft
          </button>

          <button
            onClick={onNext}
            disabled={!allSectionsHaveQuestions}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue to Rules
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
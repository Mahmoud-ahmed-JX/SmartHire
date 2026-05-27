import { useState, useCallback } from "react";
import {
  Plus,
  ArrowRight,
  ArrowLeft,
  Edit,
  Trash2,
  GripVertical,
  Save,
} from "lucide-react";
import { useDrag, useDrop } from "react-dnd";
import { Section } from "../AssessmentBuilder";

interface SectionsSetupProps {
  sections: Section[];
  updateSections: (sections: Section[]) => void;
  onNext: () => void;
  onPrev: () => void;
}

interface SectionCardProps {
  section: Section;
  index: number;
  moveSection: (dragIndex: number, hoverIndex: number) => void;
  onEdit: (section: Section) => void;
  onDelete: (id: string) => void;
}

const ITEM_TYPE = "SECTION";

function SectionCard({
  section,
  index,
  moveSection,
  onEdit,
  onDelete,
}: SectionCardProps) {
  const [{ isDragging }, drag, preview] = useDrag({
    type: ITEM_TYPE,
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: ITEM_TYPE,
    hover: (draggedItem: { index: number }) => {
      if (draggedItem.index !== index) {
        moveSection(draggedItem.index, index);
        draggedItem.index = index;
      }
    },
  });

  return (
    <div
      ref={(node) => preview(drop(node))}
      className={`bg-white border border-zinc-200 rounded-lg p-4 transition-all ${
        isDragging ? "opacity-50" : "opacity-100"
      }`}
    >
      <div className="flex items-start gap-4">
        <button
          ref={drag}
          className="cursor-grab active:cursor-grabbing mt-1 hover:bg-zinc-100 rounded p-1"
        >
          <GripVertical className="w-5 h-5 text-zinc-400" />
        </button>

        <div className="flex-1">
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-zinc-900">{section.name}</h3>
                <span
                  className={`px-2 py-0.5 text-xs rounded ${
                    section.type === "technical"
                      ? "bg-blue-50 text-blue-700"
                      : section.type === "soft-skills"
                      ? "bg-purple-50 text-purple-700"
                      : "bg-green-50 text-green-700"
                  }`}
                >
                  {section.type === "soft-skills" ? "Soft Skills" : section.type}
                </span>
              </div>
              <p className="text-sm text-zinc-600">
                {section.questions.length} questions
                {section.timeLimit && ` · ${section.timeLimit} minutes`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onEdit(section)}
                className="p-1.5 hover:bg-zinc-100 rounded transition-colors"
              >
                <Edit className="w-4 h-4 text-zinc-600" />
              </button>
              <button
                onClick={() => onDelete(section.id)}
                className="p-1.5 hover:bg-red-50 rounded transition-colors"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <span className="text-xs text-zinc-500">Weight</span>
              <p className="text-sm text-zinc-900">{section.weight}%</p>
            </div>
            <div>
              <span className="text-xs text-zinc-500">Difficulty</span>
              <p className="text-sm text-zinc-900 capitalize">
                {section.difficulty}
              </p>
            </div>
            <div>
              <span className="text-xs text-zinc-500">Time Limit</span>
              <p className="text-sm text-zinc-900">
                {section.timeLimit ? `${section.timeLimit} min` : "No limit"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SectionFormProps {
  section?: Section;
  onSave: (section: Omit<Section, "id" | "questions">) => void;
  onCancel: () => void;
  existingWeight: number;
}

function SectionForm({
  section,
  onSave,
  onCancel,
  existingWeight,
}: SectionFormProps) {
  const [formData, setFormData] = useState({
    name: section?.name || "",
    type: section?.type || ("technical" as const),
    weight: section?.weight || 0,
    timeLimit: section?.timeLimit || 0,
    difficulty: section?.difficulty || ("medium" as const),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const maxWeight = 100 - existingWeight + (section?.weight || 0);

  return (
    <div className="bg-white rounded-xl border border-zinc-200 p-6">
      <h3 className="text-lg text-zinc-900 mb-4">
        {section ? "Edit Section" : "Add New Section"}
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-zinc-700 mb-2">
            Section Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., React & Component Design"
            className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-zinc-700 mb-2">
              Section Type <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.type}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  type: e.target.value as "technical" | "soft-skills" | "scenario",
                })
              }
              className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="technical">Technical</option>
              <option value="soft-skills">Soft Skills</option>
              <option value="scenario">Scenario-Based</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-zinc-700 mb-2">
              Weight (%) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={formData.weight}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  weight: parseInt(e.target.value) || 0,
                })
              }
              min="0"
              max={maxWeight}
              className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <p className="text-xs text-zinc-500 mt-1">
              Available: {maxWeight}% remaining
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-zinc-700 mb-2">
              Time Limit (minutes)
            </label>
            <input
              type="number"
              value={formData.timeLimit}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  timeLimit: parseInt(e.target.value) || 0,
                })
              }
              min="0"
              placeholder="Optional"
              className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-zinc-500 mt-1">0 = no time limit</p>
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

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {section ? "Update Section" : "Add Section"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default function SectionsSetup({
  sections,
  updateSections,
  onNext,
  onPrev,
}: SectionsSetupProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingSection, setEditingSection] = useState<Section | null>(null);

  const moveSection = useCallback(
    (dragIndex: number, hoverIndex: number) => {
      const newSections = [...sections];
      const [removed] = newSections.splice(dragIndex, 1);
      newSections.splice(hoverIndex, 0, removed);
      updateSections(newSections);
    },
    [sections, updateSections]
  );

  const handleSave = (
    sectionData: Omit<Section, "id" | "questions">
  ) => {
    if (editingSection) {
      updateSections(
        sections.map((s) =>
          s.id === editingSection.id
            ? { ...s, ...sectionData }
            : s
        )
      );
      setEditingSection(null);
    } else {
      const newSection: Section = {
        ...sectionData,
        id: `section-${Date.now()}`,
        questions: [],
      };
      updateSections([...sections, newSection]);
    }
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this section?")) {
      updateSections(sections.filter((s) => s.id !== id));
    }
  };

  const handleEdit = (section: Section) => {
    setEditingSection(section);
    setShowForm(true);
  };

  const totalWeight = sections.reduce((sum, s) => sum + s.weight, 0);
  const existingWeight = editingSection
    ? totalWeight - editingSection.weight
    : totalWeight;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl text-zinc-900 mb-2">Sections Setup</h2>
        <p className="text-zinc-600">
          Create and organize assessment sections with their weights and time limits
        </p>
      </div>

      {/* Weight Progress */}
      {sections.length > 0 && (
        <div className="bg-white rounded-xl border border-zinc-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-zinc-700">Total Weight Distribution</span>
            <span
              className={`text-sm ${
                totalWeight === 100
                  ? "text-green-600"
                  : totalWeight > 100
                  ? "text-red-600"
                  : "text-amber-600"
              }`}
            >
              {totalWeight}% / 100%
            </span>
          </div>
          <div className="w-full bg-zinc-100 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                totalWeight === 100
                  ? "bg-green-500"
                  : totalWeight > 100
                  ? "bg-red-500"
                  : "bg-amber-500"
              }`}
              style={{ width: `${Math.min(totalWeight, 100)}%` }}
            />
          </div>
          {totalWeight !== 100 && (
            <p className="text-xs text-zinc-500 mt-2">
              {totalWeight < 100
                ? `${100 - totalWeight}% remaining to allocate`
                : `Over by ${totalWeight - 100}%`}
            </p>
          )}
        </div>
      )}

      {/* Add Section Button */}
      {!showForm && (
        <button
          onClick={() => {
            setEditingSection(null);
            setShowForm(true);
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-zinc-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors text-zinc-600 hover:text-blue-600"
        >
          <Plus className="w-5 h-5" />
          Add New Section
        </button>
      )}

      {/* Section Form */}
      {showForm && (
        <SectionForm
          section={editingSection || undefined}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingSection(null);
          }}
          existingWeight={existingWeight}
        />
      )}

      {/* Sections List */}
      {sections.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm text-zinc-700">
              Sections ({sections.length})
            </h3>
            <span className="text-xs text-zinc-500">
              Drag to reorder
            </span>
          </div>
          {sections.map((section, index) => (
            <SectionCard
              key={section.id}
              section={section}
              index={index}
              moveSection={moveSection}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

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
            disabled={sections.length === 0 || totalWeight !== 100}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue to Questions
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

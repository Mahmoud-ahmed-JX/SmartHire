import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Clock, ChevronLeft, ChevronRight, Flag, ShieldCheck, AlertTriangle, Eye, CheckCircle2 } from "lucide-react";

const questions = [
  {
    id: 1,
    section: "Technical",
    text: "What is the primary purpose of React hooks?",
    options: [
      "To manage component lifecycle in functional components",
      "To style components with CSS",
      "To handle client-side routing",
      "To compile JSX into JavaScript",
    ],
  },
  {
    id: 2,
    section: "Technical",
    text: "Which hook would you use to perform side effects in a React component?",
    options: ["useState", "useEffect", "useContext", "useMemo"],
  },
  {
    id: 3,
    section: "Technical",
    text: "What does the virtual DOM do in React?",
    options: [
      "Directly manipulates the browser DOM",
      "Creates a lightweight copy of the DOM for efficient diffing and updates",
      "Stores component state between renders",
      "Makes API calls asynchronously",
    ],
  },
  {
    id: 4,
    section: "Problem Solving",
    text: "You have a list of 1 million items. Which approach best handles rendering performance?",
    options: [
      "Render all items at once with React.Fragment",
      "Use virtualized rendering (e.g. react-window) to only render visible items",
      "Use setTimeout to batch render items",
      "Paginate on the backend only",
    ],
  },
  {
    id: 5,
    section: "Soft Skills",
    text: "A teammate pushes code that breaks the production build. What is your first action?",
    options: [
      "Immediately revert their commit without discussion",
      "Announce the issue in the team channel and collaborate on a hotfix",
      "Fix it yourself silently to avoid conflict",
      "Escalate directly to management",
    ],
  },
];

const TOTAL_SECONDS = 2700; // 45 minutes

export default function TakeAssessment() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<number>>(new Set());
  const [timeRemaining, setTimeRemaining] = useState(TOTAL_SECONDS);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [focusEvents, setFocusEvents] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const [warningMessage, setWarningMessage] = useState("");
  const [integrityStatus, setIntegrityStatus] = useState<"clean" | "warning" | "critical">("clean");
  const warningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Timer countdown ──
  useEffect(() => {
    if (timeRemaining <= 0) return;
    const interval = setInterval(() => setTimeRemaining((t) => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timeRemaining]);

  // ── Tab/focus detection ──
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitches((n) => {
          const next = n + 1;
          triggerWarning(`Tab switch detected! (${next} total)`, next >= 5 ? "critical" : next >= 3 ? "warning" : "clean");
          return next;
        });
      }
    };

    const handleBlur = () => {
      setFocusEvents((n) => {
        const next = n + 1;
        if (next > 2) {
          triggerWarning(`Focus lost! Your activity is being monitored. (${next} events)`, next >= 5 ? "critical" : "warning");
        }
        return next;
      });
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
    };
  }, []);

  const triggerWarning = (msg: string, status: "clean" | "warning" | "critical") => {
    setWarningMessage(msg);
    setShowWarning(true);
    setIntegrityStatus(status);
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    warningTimerRef.current = setTimeout(() => setShowWarning(false), 4000);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSelectAnswer = (optionIndex: number) => {
    setSelectedAnswers({ ...selectedAnswers, [currentQuestion]: optionIndex });
  };

  const toggleFlag = (index: number) => {
    setFlaggedQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const isTimeLow = timeRemaining < 300; // Under 5 minutes
  const progress = (Object.keys(selectedAnswers).length / questions.length) * 100;
  const currentSection = questions[currentQuestion].section;

  const sectionColors: Record<string, string> = {
    Technical: "bg-blue-50 text-blue-600",
    "Problem Solving": "bg-purple-50 text-purple-600",
    "Soft Skills": "bg-green-50 text-green-600",
  };

  const integrityStatusConfig = {
    clean: { color: "bg-green-500", text: "Monitored — No Issues", icon: ShieldCheck },
    warning: { color: "bg-amber-500", text: "Warning — Suspicious Activity", icon: AlertTriangle },
    critical: { color: "bg-red-500", text: "Critical — Integrity Concern", icon: AlertTriangle },
  };
  const statusCfg = integrityStatusConfig[integrityStatus];
  const StatusIcon = statusCfg.icon;

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      {/* ── Anti-Cheat Warning Banner ──────────────────────── */}
      {showWarning && (
        <div className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-3 py-3 text-white text-sm animate-pulse ${
          integrityStatus === "critical" ? "bg-red-600" : "bg-amber-500"
        }`}>
          <AlertTriangle className="w-5 h-5" />
          <span>{warningMessage}</span>
        </div>
      )}

      {/* ── Assessment Header ──────────────────────────────── */}
      <header className="bg-white border-b border-zinc-200 px-8 py-4 sticky top-0 z-40">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg text-zinc-900">React & Modern JavaScript Assessment</h1>
            <div className="flex items-center gap-3 mt-0.5">
              <span className="text-sm text-zinc-500">
                Question {currentQuestion + 1} of {questions.length}
              </span>
              <span className={`px-2 py-0.5 text-xs rounded ${sectionColors[currentSection] || "bg-zinc-50 text-zinc-600"}`}>
                {currentSection}
              </span>
            </div>
          </div>

          {/* Timer + Submit */}
          <div className="flex items-center gap-6">
            {/* Monitoring Status */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-white ${statusCfg.color}`}>
              <StatusIcon className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{statusCfg.text}</span>
              <div className="flex items-center gap-2 lg:ml-2 lg:pl-2 lg:border-l lg:border-white/30">
                <span title="Tab switches">Tabs: {tabSwitches}</span>
                <span title="Focus events">Focus: {focusEvents}</span>
              </div>
            </div>

            {/* Timer */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 ${
              isTimeLow ? "border-red-300 bg-red-50" : "border-zinc-200 bg-white"
            }`}>
              <Clock className={`w-4 h-4 ${isTimeLow ? "text-red-600" : "text-zinc-500"}`} />
              <span className={`text-lg font-mono ${isTimeLow ? "text-red-600" : "text-zinc-900"}`}>
                {formatTime(timeRemaining)}
              </span>
            </div>

            <Link
              to="/candidate/results/1"
              className="px-5 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
            >
              Submit Assessment
            </Link>
          </div>
        </div>

        {/* Overall progress bar */}
        <div className="mt-3">
          <div className="w-full h-1.5 bg-zinc-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </header>

      {/* ── Main Content ───────────────────────────────────── */}
      <div className="flex-1 grid grid-cols-4 gap-6 p-8 max-w-7xl mx-auto w-full">
        {/* Question Area */}
        <div className="col-span-3 space-y-6">
          <div className="bg-white p-8 rounded-xl border border-zinc-200">
            <div className="flex items-center gap-3 mb-6">
              <span className={`px-3 py-1 text-sm rounded ${sectionColors[currentSection] || "bg-zinc-50 text-zinc-600"}`}>
                {currentSection}
              </span>
              <span className="text-sm text-zinc-500">Question {currentQuestion + 1}</span>
              <span className="text-sm text-zinc-400">•</span>
              <span className="text-sm text-zinc-500">Multiple Choice</span>
            </div>

            <h2 className="text-xl text-zinc-900 mb-6 leading-relaxed">
              {questions[currentQuestion].text}
            </h2>

            <div className="space-y-3 mb-8">
              {questions[currentQuestion].options.map((option, index) => {
                const isSelected = selectedAnswers[currentQuestion] === index;
                return (
                  <button
                    key={index}
                    onClick={() => handleSelectAnswer(index)}
                    className={`w-full text-left p-4 border-2 rounded-xl transition-all ${
                      isSelected
                        ? "border-blue-600 bg-blue-50 shadow-sm"
                        : "border-zinc-200 bg-white hover:bg-zinc-50 hover:border-zinc-300"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                          isSelected
                            ? "border-blue-600 bg-blue-600"
                            : "border-zinc-300"
                        }`}
                      >
                        {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                      <div className="flex items-center gap-2 flex-1">
                        <span className="text-sm text-zinc-900">{option}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-zinc-200">
              <button
                onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                disabled={currentQuestion === 0}
                className="flex items-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed text-sm"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <button
                onClick={() => toggleFlag(currentQuestion)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors border ${
                  flaggedQuestions.has(currentQuestion)
                    ? "bg-amber-50 border-amber-300 text-amber-700"
                    : "border-zinc-300 text-zinc-600 hover:bg-zinc-50"
                }`}
              >
                <Flag className="w-4 h-4" />
                {flaggedQuestions.has(currentQuestion) ? "Flagged for Review" : "Flag for Review"}
              </button>

              <button
                onClick={() => setCurrentQuestion(Math.min(questions.length - 1, currentQuestion + 1))}
                disabled={currentQuestion === questions.length - 1}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed text-sm"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Progress */}
          <div className="bg-white p-5 rounded-xl border border-zinc-200">
            <h3 className="text-sm text-zinc-900 mb-4">Progress</h3>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-zinc-600">Answered</span>
              <span className="text-zinc-900">{Object.keys(selectedAnswers).length}/{questions.length}</span>
            </div>
            <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden mb-3">
              <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
            <div className="flex items-center justify-between text-xs text-zinc-500">
              <span>{flaggedQuestions.size} flagged</span>
              <span>{questions.length - Object.keys(selectedAnswers).length} unanswered</span>
            </div>
          </div>

          {/* Question Navigator */}
          <div className="bg-white p-5 rounded-xl border border-zinc-200">
            <h3 className="text-sm text-zinc-900 mb-4">Question Navigator</h3>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentQuestion(index)}
                  className={`aspect-square rounded-lg text-xs transition-colors relative ${
                    currentQuestion === index
                      ? "bg-blue-600 text-white shadow-sm"
                      : selectedAnswers[index] !== undefined
                      ? "bg-green-100 text-green-700 border border-green-200"
                      : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                  }`}
                >
                  {index + 1}
                  {flaggedQuestions.has(index) && (
                    <div className="absolute top-0 right-0 w-2 h-2 bg-amber-500 rounded-full -mt-0.5 -mr-0.5" />
                  )}
                </button>
              ))}
            </div>
            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-blue-600" /><span className="text-zinc-600">Current</span></div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-green-100 border border-green-200" /><span className="text-zinc-600">Answered</span></div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-zinc-100" /><span className="text-zinc-600">Unanswered</span></div>
              <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-amber-500" /><span className="text-zinc-600">Flagged</span></div>
            </div>
          </div>

          {/* Integrity Monitor */}
          <div className={`p-4 rounded-xl border ${
            integrityStatus === "critical" ? "bg-red-50 border-red-200" :
            integrityStatus === "warning" ? "bg-amber-50 border-amber-200" :
            "bg-zinc-50 border-zinc-200"
          }`}>
            <h3 className={`text-sm mb-3 flex items-center gap-2 ${
              integrityStatus === "critical" ? "text-red-900" :
              integrityStatus === "warning" ? "text-amber-900" : "text-zinc-900"
            }`}>
              <ShieldCheck className="w-4 h-4" />
              Integrity Monitor
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-zinc-600">Tab switches</span>
                <span className={tabSwitches > 3 ? "text-red-600" : "text-zinc-700"}>{tabSwitches}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-600">Focus events</span>
                <span className={focusEvents > 2 ? "text-amber-600" : "text-zinc-700"}>{focusEvents}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-600">Status</span>
                <span className={
                  integrityStatus === "critical" ? "text-red-600" :
                  integrityStatus === "warning" ? "text-amber-600" : "text-green-600"
                }>
                  {integrityStatus === "clean" ? "Clean" : integrityStatus === "warning" ? "Warning" : "Critical"}
                </span>
              </div>
            </div>
          </div>

          {/* Rules reminder */}
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl">
            <h3 className="text-sm text-blue-900 mb-2 flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Assessment Rules
            </h3>
            <div className="space-y-1.5 text-xs text-blue-700">
              <div className="flex items-start gap-1.5"><CheckCircle2 className="w-3 h-3 mt-0.5 flex-shrink-0" /><span>All questions must be answered</span></div>
              <div className="flex items-start gap-1.5"><CheckCircle2 className="w-3 h-3 mt-0.5 flex-shrink-0" /><span>Questions are in randomized order</span></div>
              <div className="flex items-start gap-1.5"><AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0 text-amber-500" /><span>Tab switching is monitored</span></div>
              <div className="flex items-start gap-1.5"><AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0 text-amber-500" /><span>Copy-paste is disabled</span></div>
              <div className="flex items-start gap-1.5"><Clock className="w-3 h-3 mt-0.5 flex-shrink-0" /><span>Auto-submit at time limit</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

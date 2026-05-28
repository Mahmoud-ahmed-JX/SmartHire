import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Clock, ChevronLeft, ChevronRight, Flag, ShieldCheck, AlertTriangle } from "lucide-react";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { useToast } from "../../components/Toast";
import type { AssessmentAttempt, AttemptQuestion } from "../../../types";

interface BehaviorEventPayload {
  eventType: string;
  questionId: string | null;
  metadataJson: string | null;
  occurredAt: string;
  severity: "Low" | "Medium" | "High";
}

export default function TakeAssessment() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [attempt, setAttempt] = useState<AssessmentAttempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [focusEvents, setFocusEvents] = useState(0);
  const [warning, setWarning] = useState<{ msg: string; status: "warning" | "critical" } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const warningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Start (or resume) attempt
  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.post<AssessmentAttempt>(ENDPOINTS.CANDIDATE.START_ASSESSMENT(id))
      .then((dto) => {
        setAttempt(dto);
        setSecondsRemaining(dto.secondsRemaining ?? 0);
        setCurrentIdx(dto.currentQuestionIndex ?? 0);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to start assessment"))
      .finally(() => setLoading(false));
  }, [id]);

  // Timer
  useEffect(() => {
    if (secondsRemaining <= 0 || !attempt) return;
    const interval = setInterval(() => setSecondsRemaining((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(interval);
  }, [secondsRemaining, attempt]);

  // Auto-submit when timer hits 0
  useEffect(() => {
    if (attempt && secondsRemaining === 0 && !submitting) {
      handleSubmit(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsRemaining]);

  const logBehavior = async (
    eventType: string,
    metadata?: Record<string, unknown>,
    severity: "Low" | "Medium" | "High" = "Low"
  ) => {
    if (!attempt) return;
    const payload: BehaviorEventPayload = {
      eventType,
      questionId: null,
      metadataJson: metadata ? JSON.stringify(metadata) : null,
      occurredAt: new Date().toISOString(),
      severity,
    };
    try {
      await api.post(ENDPOINTS.CANDIDATE.BEHAVIOR_EVENT(attempt.attemptId), payload);
    } catch {
      // best-effort logging
    }
  };

  const triggerWarning = (msg: string, status: "warning" | "critical") => {
    setWarning({ msg, status });
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    warningTimerRef.current = setTimeout(() => setWarning(null), 4000);
  };

  // Tab/focus detection
  useEffect(() => {
    if (!attempt) return;
    const handleVisibility = () => {
      if (document.hidden) {
        setTabSwitches((n) => {
          const next = n + 1;
          logBehavior("TabSwitch", { count: next });
          triggerWarning(`Tab switch detected (${next} total)`, next >= (attempt.maxTabSwitches || 5) ? "critical" : "warning");
          return next;
        });
      }
    };
    const handleBlur = () => {
      setFocusEvents((n) => {
        const next = n + 1;
        logBehavior("FocusLoss", { count: next });
        if (next > 2) {
          triggerWarning(`Focus lost (${next} events)`, next >= (attempt.maxFocusLosses || 5) ? "critical" : "warning");
        }
        return next;
      });
    };
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const questions: AttemptQuestion[] = attempt?.questions ?? [];
  const current = questions[currentIdx];

  const handleSelectAnswer = async (q: AttemptQuestion, optionId: string) => {
    const isMulti = q.type === "MultipleChoice";
    setAnswers((prev) => {
      const prevList = prev[q.questionId] ?? [];
      let next: string[];
      if (isMulti) {
        next = prevList.includes(optionId) ? prevList.filter((x) => x !== optionId) : [...prevList, optionId];
      } else {
        next = [optionId];
      }
      // Save remotely (best-effort)
      if (attempt) {
        api.post(ENDPOINTS.CANDIDATE.SAVE_ANSWER(attempt.attemptId), {
          questionId: q.questionId,
          selectedOptionIds: next,
        }).catch(() => {});
      }
      return { ...prev, [q.questionId]: next };
    });
  };

  const toggleFlag = (qid: string) => {
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(qid)) next.delete(qid); else next.add(qid);
      return next;
    });
  };

  const handleSubmit = async (auto = false) => {
    if (!attempt) return;
    setSubmitting(true);
    try {
      await api.post(ENDPOINTS.CANDIDATE.SUBMIT_ATTEMPT(attempt.attemptId));
      showToast(auto ? "Time's up — assessment submitted" : "Assessment submitted", "success");
      navigate(`/candidate/results/${attempt.attemptId}`, { replace: true });
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Submit failed", "error");
      setSubmitting(false);
    }
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
  const progress = useMemo(() => {
    if (questions.length === 0) return 0;
    return (Object.keys(answers).length / questions.length) * 100;
  }, [answers, questions]);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-zinc-50 text-sm text-zinc-500">Starting assessment…</div>;
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 p-6">
        <div className="bg-white border border-red-200 rounded-xl p-8 max-w-md text-center">
          <AlertTriangle className="w-10 h-10 text-red-600 mx-auto mb-3" />
          <h2 className="text-lg text-zinc-900 mb-2">Couldn't start assessment</h2>
          <p className="text-sm text-zinc-700 mb-4">{error}</p>
          <button onClick={() => navigate("/candidate/applications")} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
            Back to Applications
          </button>
        </div>
      </div>
    );
  }
  if (!attempt || !current) {
    return <div className="min-h-screen flex items-center justify-center bg-zinc-50 text-sm text-zinc-500">No questions available.</div>;
  }

  const isTimeLow = secondsRemaining < 300;
  const selected = answers[current.questionId] ?? [];

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      {warning && (
        <div className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-3 py-3 text-white text-sm ${warning.status === "critical" ? "bg-red-600" : "bg-amber-500"}`}>
          <AlertTriangle className="w-5 h-5" />
          <span>{warning.msg}</span>
        </div>
      )}

      <header className="bg-white border-b border-zinc-200 px-4 sm:px-8 py-4 sticky top-0 z-40">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg text-zinc-900">Assessment</h1>
            <div className="flex items-center gap-3 mt-0.5">
              <span className="text-sm text-zinc-500">Question {currentIdx + 1} of {questions.length}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm">
              <ShieldCheck className="w-4 h-4 text-green-600" />
              <span className="text-zinc-600 hidden sm:inline">Monitored</span>
            </div>
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${isTimeLow ? "bg-red-50 text-red-700" : "bg-zinc-100 text-zinc-700"}`}>
              <Clock className="w-4 h-4" />
              <span className="text-sm font-medium">{formatTime(secondsRemaining)}</span>
            </div>
          </div>
        </div>
        <div className="mt-3 w-full h-1.5 bg-zinc-200 rounded-full overflow-hidden">
          <div className="h-full bg-blue-600 transition-all" style={{ width: `${progress}%` }} />
        </div>
      </header>

      <main className="flex-1 flex">
        <div className="flex-1 p-4 sm:p-8">
          <div className="max-w-3xl mx-auto bg-white rounded-xl border border-zinc-200 p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 mb-6">
              <h2 className="text-base sm:text-lg text-zinc-900 whitespace-pre-line">{current.text}</h2>
              <button onClick={() => toggleFlag(current.questionId)} className={`p-2 rounded-lg flex-shrink-0 ${flagged.has(current.questionId) ? "bg-amber-50 text-amber-600" : "text-zinc-400 hover:bg-zinc-100"}`} title="Flag for review">
                <Flag className="w-4 h-4" />
              </button>
            </div>

            {current.codeSnippet && (
              <pre className="bg-zinc-900 text-zinc-100 text-sm p-4 rounded-lg overflow-x-auto mb-6">{current.codeSnippet}</pre>
            )}
            {current.imageUrl && (
              <img src={current.imageUrl} alt="" className="max-w-full rounded-lg mb-6" />
            )}

            <div className="space-y-3">
              {current.options.map((opt) => {
                const isSelected = selected.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleSelectAnswer(current, opt.id)}
                    className={`w-full text-left p-4 border-2 rounded-lg transition-colors ${isSelected ? "border-blue-500 bg-blue-50" : "border-zinc-200 hover:border-blue-300 hover:bg-zinc-50"}`}
                  >
                    <span className="text-sm text-zinc-900">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-8 pt-6 border-t border-zinc-200">
              <button onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))} disabled={currentIdx === 0} className="flex items-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 disabled:opacity-50 disabled:cursor-not-allowed">
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              {currentIdx < questions.length - 1 ? (
                <button onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))} className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button onClick={() => handleSubmit(false)} disabled={submitting} className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50">
                  {submitting ? "Submitting…" : "Submit Assessment"}
                </button>
              )}
            </div>
          </div>
        </div>

        <aside className="hidden lg:block w-64 bg-white border-l border-zinc-200 p-6">
          <h3 className="text-sm text-zinc-900 mb-4">Questions</h3>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const isAnswered = (answers[q.questionId]?.length ?? 0) > 0;
              const isFlagged = flagged.has(q.questionId);
              const isCurrent = idx === currentIdx;
              return (
                <button
                  key={q.questionId}
                  onClick={() => setCurrentIdx(idx)}
                  className={`aspect-square text-xs rounded transition-colors ${isCurrent ? "ring-2 ring-blue-500" : ""} ${isFlagged ? "bg-amber-50 text-amber-700 border border-amber-300" : isAnswered ? "bg-blue-100 text-blue-700" : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-6 pt-6 border-t border-zinc-200 space-y-2 text-xs text-zinc-600">
            <div>Tab switches: {tabSwitches}{attempt.maxTabSwitches ? ` / ${attempt.maxTabSwitches}` : ""}</div>
            <div>Focus losses: {focusEvents}{attempt.maxFocusLosses ? ` / ${attempt.maxFocusLosses}` : ""}</div>
          </div>
        </aside>
      </main>
    </div>
  );
}

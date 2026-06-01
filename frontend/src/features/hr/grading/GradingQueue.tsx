/**
 * GradingQueue — HR manual grading page.
 *
 * List view: shows all submitted attempts that have at least one ungraded
 * open-ended / scenario / coding answer.
 * Detail view: HR clicks an attempt → sees all manual answers + grading inputs.
 */
import { useState } from "react";
import { useApiData } from "../../../hooks/useApiData";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import { DashboardSkeleton } from "../../../components/LoadingSkeleton";
import { ApiError } from "../../../components/ApiStates";
import styles from "./GradingQueue.module.css";

// ── Types ─────────────────────────────────────────────────────────────────────

interface PendingAttempt {
  attemptId: string;
  candidateName: string;
  candidateEmail: string;
  assessmentName: string;
  campaignId: string;
  submittedAt: string;
  totalManualQuestions: number;
  gradedCount: number;
}

interface AnswerForGrading {
  answerId: string;
  questionId: string;
  questionText: string;
  questionType: string;
  codeSnippet?: string | null;
  textAnswer?: string | null;
  maxScore: number;
  isManuallyGraded: boolean;
  manualScore?: number | null;
  manualFeedback?: string | null;
  gradedAt?: string | null;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function GradingQueue() {
  const [selectedAttempt, setSelectedAttempt] = useState<PendingAttempt | null>(null);

  const { data: pending, loading, error, refetch } = useApiData<PendingAttempt[]>(
    ENDPOINTS.HR.PENDING_GRADING
  );

  if (loading) return <DashboardSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  // ── Detail view ──────────────────────────────────────────────────────────
  if (selectedAttempt) {
    return (
      <AttemptGradingDetail
        attempt={selectedAttempt}
        onBack={() => { setSelectedAttempt(null); refetch(); }}
      />
    );
  }

  // ── List view ────────────────────────────────────────────────────────────
  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div>
          <h1 className={styles.pageTitle}>Manual Grading Queue</h1>
          <p className={styles.pageSubtitle}>
            {(pending?.length ?? 0) === 0
              ? "No assessments pending grading."
              : `${pending!.length} attempt${pending!.length !== 1 ? "s" : ""} awaiting review`}
          </p>
        </div>
      </div>

      {(!pending || pending.length === 0) ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>✅</div>
          <h2 className={styles.emptyTitle}>All caught up!</h2>
          <p className={styles.emptyText}>No assessments are currently waiting for manual grading.</p>
        </div>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Candidate</th>
                <th className={styles.th}>Assessment</th>
                <th className={styles.th}>Submitted</th>
                <th className={styles.th}>Progress</th>
                <th className={styles.th}></th>
              </tr>
            </thead>
            <tbody>
              {pending!.map(a => (
                <tr key={a.attemptId} className={styles.tr}>
                  <td className={styles.td}>
                    <div className={styles.candidateName}>{a.candidateName}</div>
                    <div className={styles.candidateEmail}>{a.candidateEmail}</div>
                  </td>
                  <td className={styles.td}>{a.assessmentName}</td>
                  <td className={styles.td}>{new Date(a.submittedAt).toLocaleDateString()}</td>
                  <td className={styles.td}>
                    <div className={styles.progressBar}>
                      <div
                        className={styles.progressFill}
                        style={{ width: `${a.totalManualQuestions === 0 ? 0 : (a.gradedCount / a.totalManualQuestions) * 100}%` }}
                      />
                    </div>
                    <span className={styles.progressText}>{a.gradedCount} / {a.totalManualQuestions} graded</span>
                  </td>
                  <td className={styles.td}>
                    <button onClick={() => setSelectedAttempt(a)} className={styles.gradeBtn}>
                      Grade →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── AttemptGradingDetail ──────────────────────────────────────────────────────

function AttemptGradingDetail({
  attempt,
  onBack,
}: {
  attempt: PendingAttempt;
  onBack: () => void;
}) {
  const { data: answers, loading, error, refetch } = useApiData<AnswerForGrading[]>(
    ENDPOINTS.HR.GRADING_ATTEMPT_ANSWERS(attempt.attemptId)
  );

  const [scores, setScores] = useState<Record<string, string>>({});
  const [feedbacks, setFeedbacks] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [saveErrors, setSaveErrors] = useState<Record<string, string>>({});
  const [batchSaving, setBatchSaving] = useState(false);
  const [batchError, setBatchError] = useState<string | null>(null);
  const [batchSuccess, setBatchSuccess] = useState(false);

  async function submitGrade(answer: AnswerForGrading) {
    const scoreStr = scores[answer.answerId] ?? String(answer.manualScore ?? "");
    const score = parseFloat(scoreStr);
    if (isNaN(score) || score < 0 || score > answer.maxScore) {
      setSaveErrors(prev => ({ ...prev, [answer.answerId]: `Score must be 0–${answer.maxScore}` }));
      return;
    }
    setSaving(prev => ({ ...prev, [answer.answerId]: true }));
    setSaveErrors(prev => ({ ...prev, [answer.answerId]: "" }));
    try {
      await api.put(ENDPOINTS.HR.GRADE_ANSWER(attempt.attemptId, answer.answerId), {
        manualScore: score,
        manualFeedback: (feedbacks[answer.answerId] ?? answer.manualFeedback ?? "").trim() || null,
      });
      setSaved(prev => ({ ...prev, [answer.answerId]: true }));
      refetch();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to save grade.";
      setSaveErrors(prev => ({ ...prev, [answer.answerId]: msg }));
    } finally {
      setSaving(prev => ({ ...prev, [answer.answerId]: false }));
    }
  }

  async function saveAll() {
    if (!answers) return;
    setBatchError(null);
    setBatchSuccess(false);

    // Collect every answer (already-graded ones use their existing score unless overridden)
    const grades: { answerId: string; manualScore: number; manualFeedback: string | null }[] = [];
    const errors: string[] = [];

    for (const ans of answers) {
      const scoreStr = scores[ans.answerId] ?? (ans.manualScore != null ? String(ans.manualScore) : "");
      const score = parseFloat(scoreStr);
      if (isNaN(score) || score < 0 || score > ans.maxScore) {
        errors.push(`Q: "${ans.questionText.slice(0, 40)}…" — score must be 0–${ans.maxScore}`);
        continue;
      }
      grades.push({
        answerId: ans.answerId,
        manualScore: score,
        manualFeedback: (feedbacks[ans.answerId] ?? ans.manualFeedback ?? "").trim() || null,
      });
    }

    if (errors.length > 0) {
      setBatchError(errors.join("\n"));
      return;
    }

    setBatchSaving(true);
    try {
      await api.put(ENDPOINTS.HR.BATCH_GRADE_ANSWERS(attempt.attemptId), { grades });
      setBatchSuccess(true);
      onBack(); // return to queue after successful finalization
    } catch (e: unknown) {
      setBatchError(e instanceof Error ? e.message : "Failed to save grades.");
    } finally {
      setBatchSaving(false);
    }
  }

  if (loading) return <DashboardSkeleton />;
  if (error)   return <ApiError message={error} onRetry={refetch} />;

  const totalGraded = answers?.filter(a => a.isManuallyGraded || saved[a.answerId]).length ?? 0;
  const total = answers?.length ?? 0;

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <button onClick={onBack} className={styles.backLink}>← Back to Queue</button>
        <div>
          <h1 className={styles.pageTitle}>{attempt.candidateName}</h1>
          <p className={styles.pageSubtitle}>
            {attempt.assessmentName} · Submitted {new Date(attempt.submittedAt).toLocaleDateString()} ·{" "}
            <span style={{ color: totalGraded === total ? "#16a34a" : "#d97706" }}>
              {totalGraded}/{total} graded
            </span>
          </p>
        </div>
        <button
          onClick={saveAll}
          disabled={batchSaving || !answers || answers.length === 0}
          className={styles.saveAllBtn}
        >
          {batchSaving ? "Saving…" : "Save All & Finalize"}
        </button>
      </div>

      {batchError && (
        <div className={styles.batchError}>
          <strong>Could not save all grades:</strong>
          <pre style={{ margin: "4px 0 0", whiteSpace: "pre-wrap", fontSize: "0.8rem" }}>{batchError}</pre>
        </div>
      )}
      {batchSuccess && (
        <div className={styles.batchSuccess}>All grades saved and attempt finalized ✓</div>
      )}

      <div className={styles.answersList}>
        {answers?.map((ans, idx) => {
          const isGraded = ans.isManuallyGraded || saved[ans.answerId];
          const currentScore = scores[ans.answerId] ?? (ans.manualScore != null ? String(ans.manualScore) : "");
          const currentFeedback = feedbacks[ans.answerId] ?? (ans.manualFeedback ?? "");
          return (
            <div key={ans.answerId} className={`${styles.answerCard} ${isGraded ? styles.answerCardGraded : ""}`}>
              <div className={styles.answerHeader}>
                <span className={styles.qNum}>Q{idx + 1}</span>
                <span className={styles.qType}>{ans.questionType}</span>
                <span className={styles.qMaxScore}>{ans.maxScore} pts max</span>
                {isGraded && (
                  <span className={styles.gradedBadge}>✓ Graded — {ans.manualScore ?? currentScore} pts</span>
                )}
              </div>

              <p className={styles.questionText}>{ans.questionText}</p>

              {ans.codeSnippet && (
                <pre className={styles.codeSnippet}>{ans.codeSnippet}</pre>
              )}

              <div className={styles.textAnswerBox}>
                <div className={styles.textAnswerLabel}>Candidate's Answer</div>
                {ans.textAnswer ? (
                  <pre className={styles.textAnswer}>{ans.textAnswer}</pre>
                ) : (
                  <p className={styles.noAnswer}>No answer provided.</p>
                )}
              </div>

              {/* Grading inputs */}
              <div className={styles.gradingRow}>
                <div className={styles.scoreField}>
                  <label className={styles.scoreLabel}>Score (0–{ans.maxScore})</label>
                  <input
                    type="number"
                    min={0}
                    max={ans.maxScore}
                    step={0.5}
                    value={currentScore}
                    onChange={e => {
                      setScores(prev => ({ ...prev, [ans.answerId]: e.target.value }));
                      setSaved(prev => ({ ...prev, [ans.answerId]: false }));
                    }}
                    className={styles.scoreInput}
                    placeholder="0"
                  />
                </div>
                <div className={styles.feedbackField}>
                  <label className={styles.scoreLabel}>Feedback (optional)</label>
                  <textarea
                    rows={2}
                    value={currentFeedback}
                    onChange={e => {
                      setFeedbacks(prev => ({ ...prev, [ans.answerId]: e.target.value }));
                      setSaved(prev => ({ ...prev, [ans.answerId]: false }));
                    }}
                    className={styles.feedbackInput}
                    placeholder="Optional feedback for the candidate..."
                  />
                </div>
                <div className={styles.saveBtnCol}>
                  <button
                    onClick={() => submitGrade(ans)}
                    disabled={saving[ans.answerId]}
                    className={styles.saveGradeBtn}
                  >
                    {saving[ans.answerId] ? "Saving…" : isGraded && !saved[ans.answerId] ? "Update" : "Save Grade"}
                  </button>
                  {saveErrors[ans.answerId] && (
                    <p className={styles.saveError}>{saveErrors[ans.answerId]}</p>
                  )}
                  {saved[ans.answerId] && (
                    <p className={styles.saveSuccess}>Saved ✓</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * TakeAssessment — fullscreen exam page, no sidebar.
 * Connects to:
 *   POST /api/candidate/assessments/:id/start  (or /practice/:id/start)
 *   GET  /api/candidate/attempts/:attemptId/next-question  (adaptive mode)
 *   POST /api/candidate/attempts/:attemptId/answers
 *   POST /api/candidate/attempts/:attemptId/behavior-events
 *   POST /api/candidate/attempts/:attemptId/submit
 */
import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ClockIcon, ChevronLeftIcon, ChevronRightIcon, FlagIcon, ShieldCheckIcon, AlertTriangleIcon } from "../../../components/Icons";
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import type { AssessmentAttempt, AttemptQuestion } from "../../../types";
import * as faceapi from "face-api.js";
import styles from "./TakeAssessment.module.css";


type Integrity = "clean" | "warning" | "critical";


type FaceStatus = "initializing" | "ready" | "ok" | "no-face" | "multiple" | "camera-error";
type FaceMonitorTone = "pending" | "success" | "warning" | "danger" | "muted";
type FaceMonitorState = {
  status: FaceStatus;
  message: string;
  tone: FaceMonitorTone;
  canRetry: boolean;
};

const CAMERA_INIT_TIMEOUT_MS = 10_000;
const FACE_CHECK_INTERVAL_MS = 2_000;
const HAVE_METADATA = 1;
const HAVE_CURRENT_DATA = 2;
const FACE_MODEL_URL = "/models";

const INITIAL_FACE_STATE: FaceMonitorState = {
  status: "initializing",
  message: "Initializing camera...",
  tone: "pending",
  canRetry: false,
};

const INSECURE_CAMERA_MESSAGE = "Camera only works on localhost or HTTPS.";
const UNSUPPORTED_CAMERA_MESSAGE = "Browser does not support camera access.";
const FACE_MODEL_ERROR_MESSAGE = "Camera monitor could not load face detection models. Please reload or contact support.";

function isLocalCameraOrigin() {
  return ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
}

function stopMediaStream(stream: MediaStream | null) {
  stream?.getTracks().forEach(track => track.stop());
}

function cameraErrorMessage(error: unknown) {
  const name = typeof error === "object" && error && "name" in error
    ? String((error as { name?: unknown }).name)
    : "";
  const message = error instanceof Error ? error.message : "";

  if (message === INSECURE_CAMERA_MESSAGE || message === UNSUPPORTED_CAMERA_MESSAGE) return message;
  if (message === FACE_MODEL_ERROR_MESSAGE) return message;

  if (["NotAllowedError", "PermissionDeniedError", "SecurityError"].includes(name)) {
    return "Camera permission denied. Please allow camera access and reload.";
  }
  if (["NotFoundError", "DevicesNotFoundError", "OverconstrainedError", "ConstraintNotSatisfiedError"].includes(name)) {
    return "Camera not found.";
  }
  if (["NotReadableError", "TrackStartError", "AbortError"].includes(name)) {
    return "Camera is already in use by another app.";
  }

  return message || "Camera could not start. Please check camera permissions and retry.";
}

function waitForVideoEvent(video: HTMLVideoElement, eventName: "loadedmetadata" | "canplay", timeoutMessage: string) {
  return new Promise<void>((resolve, reject) => {
    let settled = false;
    let timeoutId: number;

    function cleanup() {
      window.clearTimeout(timeoutId);
      video.removeEventListener(eventName, onEvent);
      video.removeEventListener("error", onError);
    }

    function onEvent() {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    }

    function onError() {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error("Camera preview failed to start."));
    }

    timeoutId = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(timeoutMessage));
    }, CAMERA_INIT_TIMEOUT_MS);

    video.addEventListener(eventName, onEvent, { once: true });
    video.addEventListener("error", onError, { once: true });
  });
}

async function startVideoPreview(video: HTMLVideoElement) {
  if (video.readyState < HAVE_METADATA) {
    await waitForVideoEvent(video, "loadedmetadata", "Camera preview timed out.");
  }

  await video.play();

  if (video.readyState < HAVE_CURRENT_DATA) {
    await waitForVideoEvent(video, "canplay", "Camera preview timed out.");
  }

  if (video.videoWidth === 0 || video.videoHeight === 0) {
    throw new Error("Camera preview did not produce video frames.");
  }
}

function FaceMonitor({ onStatus }: { onStatus: (s: FaceStatus, message?: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const initRunRef = useRef(0);
  const onStatusRef = useRef(onStatus);
  const [monitor, setMonitor] = useState<FaceMonitorState>(INITIAL_FACE_STATE);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    onStatusRef.current = onStatus;
  }, [onStatus]);

  const publishStatus = useCallback((next: FaceMonitorState) => {
    setMonitor(next);
    onStatusRef.current(next.status, next.message);
  }, []);

  const clearDetectionInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const stopActiveStream = useCallback(() => {
    clearDetectionInterval();
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.srcObject = null;
    }
    stopMediaStream(streamRef.current);
    streamRef.current = null;
  }, [clearDetectionInterval]);

  useEffect(() => {
    let cancelled = false;
    const runId = initRunRef.current + 1;
    initRunRef.current = runId;

    const isCurrentRun = () => !cancelled && initRunRef.current === runId;
    const publishIfCurrent = (next: FaceMonitorState) => {
      if (isCurrentRun()) publishStatus(next);
    };

    async function init() {
      stopActiveStream();
      publishIfCurrent(INITIAL_FACE_STATE);

      try {
        if (!window.isSecureContext && !isLocalCameraOrigin()) {
          throw new Error(INSECURE_CAMERA_MESSAGE);
        }
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error(UNSUPPORTED_CAMERA_MESSAGE);
        }

        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (!isCurrentRun()) {
          stopMediaStream(stream);
          return;
        }

        const video = videoRef.current;
        if (!video) {
          stopMediaStream(stream);
          throw new Error("Camera preview is unavailable. Please reload and retry.");
        }

        streamRef.current = stream;
        video.muted = true;
        video.playsInline = true;
        video.srcObject = stream;

        await startVideoPreview(video);
        if (!isCurrentRun()) return;

        publishIfCurrent({
          status: "ready",
          message: "Camera ready",
          tone: "success",
          canRetry: false,
        });
      } catch (err) {
        if (!isCurrentRun()) return;
        stopActiveStream();
        publishStatus({
          status: "camera-error",
          message: cameraErrorMessage(err),
          tone: "danger",
          canRetry: true,
        });
        return;
      }

      try {
        await faceapi.nets.tinyFaceDetector.loadFromUri(FACE_MODEL_URL);
      } catch {
        if (!isCurrentRun()) return;
        publishStatus({
          status: "camera-error",
          message: FACE_MODEL_ERROR_MESSAGE,
          tone: "danger",
          canRetry: true,
        });
        return;
      }

      const checkFace = async () => {
        const video = videoRef.current;
        if (!isCurrentRun() || !video || video.readyState < HAVE_CURRENT_DATA) return;

        try {
          const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions());
          if (!isCurrentRun()) return;

          if (detections.length === 0) {
            publishIfCurrent({
              status: "no-face",
              message: "No face detected!",
              tone: "danger",
              canRetry: false,
            });
          } else if (detections.length > 1) {
            publishIfCurrent({
              status: "multiple",
              message: "Multiple faces!",
              tone: "danger",
              canRetry: false,
            });
          } else {
            publishIfCurrent({
              status: "ok",
              message: "Face detected",
              tone: "success",
              canRetry: false,
            });
          }
        } catch {
          if (!isCurrentRun()) return;
          clearDetectionInterval();
          publishIfCurrent({
            status: "camera-error",
            message: "Camera monitor could not analyze the video. Please retry.",
            tone: "danger",
            canRetry: true,
          });
        }
      };

      void checkFace();
      intervalRef.current = setInterval(() => {
        void checkFace();
      }, FACE_CHECK_INTERVAL_MS);
    }

    void init();

    return () => {
      cancelled = true;
      stopActiveStream();
    };
  }, [retryKey, publishStatus, stopActiveStream, clearDetectionInterval]);

  const COLOR: Record<FaceMonitorTone, string> = {
    pending: "#f59e0b",
    success: "#22c55e",
    warning: "#d97706",
    danger: "#ef4444",
    muted: "#71717a",
  };
  return (
    <div className={styles.faceMonitor}>
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className={styles.faceVideo}
      />
      <div className={styles.faceStatus} style={{ background: COLOR[monitor.tone] }}>
        <span>{monitor.message}</span>
        {monitor.canRetry && (
          <button
            type="button"
            className={styles.cameraRetryBtn}
            onClick={() => setRetryKey(key => key + 1)}
          >
            Retry
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function TakeAssessment() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();           // assessmentId OR attemptId
  const [searchParams] = useSearchParams();
  const isPractice = searchParams.get("mode") === "practice";
  const campaignId = searchParams.get("campaignId") ?? undefined;  // required for real attempts
  const resumeAttemptId = !isPractice ? (searchParams.get("attemptId") ?? undefined) : undefined; // resume an in-progress real attempt
  const containerRef = useRef<HTMLDivElement>(null);

  const [attempt, setAttempt] = useState<AssessmentAttempt | null>(null);
  const [cameraBlocked, setCameraBlocked] = useState(false);
  const [questions, setQuestions] = useState<AttemptQuestion[]>([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({}); // questionId → selected optionId(s), sends [0] to backend SaveAnswerDto.selectedOptionId
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [timeLeft, setTimeLeft] = useState(0);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [focusLoss, setFocusLoss] = useState(0);
  const [integrity, setIntegrity] = useState<Integrity>("clean");
  const [warningMsg, setWarningMsg] = useState("");
  const [showWarning, setShowWarning] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const warningTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attemptIdRef = useRef<string>("");
  const cameraDisabledReportedRef = useRef(false);

  // ── Per-question time tracking (TrackTimePerQuestion) ───────────────────────
  // Timestamp (ms) since we last "charged" time for the active question. We send
  // the delta on each save; the backend accumulates it onto AssessmentAnswer.
  const activeSinceRef = useRef<number>(Date.now());
  // ── Answer-change detection (TrackAnswerChanges) ────────────────────────────
  // Last saved option-set signature per choice question — used to detect a real
  // change (vs. the first selection) before emitting an AnswerChanged event.
  const lastSavedSigRef = useRef<Record<string, string>>({});
  // Text-answer value captured on focus, compared on blur to log a single change.
  const textFocusBaselineRef = useRef<Record<string, string>>({});

  // ── Adaptive testing state ──────────────────────────────────────────────────
  // ── Text answers (OpenEnded / Scenario / Coding) ───────────────────────────
  const [textAnswers, setTextAnswers] = useState<Record<string, string>>({});
  const textSaveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // ── Adaptive testing state ──────────────────────────────────────────────────
  const [isAdaptive, setIsAdaptive] = useState(false);
  const [adaptiveQuestion, setAdaptiveQuestion] = useState<AttemptQuestion | null>(null);
  const [adaptiveAnsweredCount, setAdaptiveAnsweredCount] = useState(0);
  const [adaptiveFinished, setAdaptiveFinished] = useState(false);
  const [adaptiveNextLoading, setAdaptiveNextLoading] = useState(false);

  // ── Start attempt on mount ────────────────────────────────────────────────
  useEffect(() => {
    if (!id) return;
    // A real assessment must be launched under a campaign (unless we're resuming
    // a specific attempt). Without a campaignId the backend treats a company-owned
    // assessment as practice and rejects it. Fail clearly instead of silently
    // triggering practice-like behavior.
    if (!isPractice && !campaignId && !resumeAttemptId) {
      setError("This assessment must be opened from your application or dashboard (missing campaign reference).");
      setLoading(false);
      return;
    }
    // Resume an existing in-progress real attempt (loads saved answers + remaining
    // time) vs. starting a fresh attempt.
    const request = resumeAttemptId
      ? api.get<AssessmentAttempt>(ENDPOINTS.CANDIDATE.ATTEMPT(resumeAttemptId))
      : api.post<AssessmentAttempt>(
          isPractice
            ? ENDPOINTS.CANDIDATE.START_PRACTICE(id)
            : ENDPOINTS.CANDIDATE.START_ASSESSMENT(id, campaignId)
        );
    request
      .then(a => {
        setAttempt(a);
        attemptIdRef.current = a.attemptId;
        const qs = a.questions ?? [];
        setQuestions(qs);
        // Restore any previously saved selections when resuming.
        const restored: Record<string, string[]> = {};
        for (const qq of qs) {
          if (qq.type === "MultipleChoice" && qq.selectedOptionIds?.length) {
            restored[qq.questionId] = qq.selectedOptionIds;
          } else if (qq.selectedOptionId) {
            restored[qq.questionId] = [qq.selectedOptionId];
          }
        }
        setAnswers(restored);
        // Seed answer-change baselines so that editing a RESTORED answer after
        // resume counts as a change (and the first fresh selection does not).
        for (const [qid, ids] of Object.entries(restored)) {
          lastSavedSigRef.current[qid] = ids.slice().sort().join(",");
        }
        // Restore previously saved text answers when resuming
        const restoredText: Record<string, string> = {};
        for (const qq of qs) {
          if (qq.textAnswer) restoredText[qq.questionId] = qq.textAnswer;
        }
        if (Object.keys(restoredText).length > 0) setTextAnswers(restoredText);
        // Reset the per-question timer baseline at load/resume.
        activeSinceRef.current = Date.now();
        const expiresAt = new Date(a.expiresAt).getTime();
        setTimeLeft(a.secondsRemaining ?? Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)));
        setLoading(false);
        // Enter fullscreen
        containerRef.current?.requestFullscreen?.().catch(() => { });
        // For adaptive attempts, questions[] is empty; fetch the first question now.
        if (a.isAdaptive) {
          setIsAdaptive(true);
          api.get<AttemptQuestion | null>(ENDPOINTS.CANDIDATE.NEXT_QUESTION(a.attemptId))
            .then(nextQ => { if (!nextQ) setAdaptiveFinished(true); else setAdaptiveQuestion(nextQ); })
            .catch(() => setAdaptiveFinished(true));
        }
      })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [id, isPractice, campaignId, resumeAttemptId]);

  // ── Timer countdown ───────────────────────────────────────────────────────
  useEffect(() => {
    if (timeLeft <= 0 || !attempt) return;
    const tick = setInterval(() => setTimeLeft(t => { if (t <= 1) { clearInterval(tick); handleSubmit(); } return t - 1; }), 1000);
    return () => clearInterval(tick);
  }, [attempt, timeLeft]);

  // ── Anti-cheat events ────────────────────────────────────────────────────
  const sendEvent = useCallback((type: string) => {
    if (!attemptIdRef.current) return;
    api.post(ENDPOINTS.CANDIDATE.BEHAVIOR_EVENT(attemptIdRef.current), { eventType: type, occurredAt: new Date().toISOString(), severity: "Low", metadataJson: null }).catch(() => { });
  }, []);

  const triggerWarning = useCallback((msg: string, lvl: Integrity) => {
    setWarningMsg(msg); setShowWarning(true); setIntegrity(lvl);
    if (warningTimer.current) clearTimeout(warningTimer.current);
    warningTimer.current = setTimeout(() => setShowWarning(false), 4000);
  }, []);

  const handleFaceMonitorStatus = useCallback((s: FaceStatus) => {
    if (s === "camera-error") {
      setCameraBlocked(true);
      setIntegrity("critical");
      if (!cameraDisabledReportedRef.current) {
        cameraDisabledReportedRef.current = true;
        if (!isPractice) sendEvent("CameraDisabled");
      }
      return;
    }

    if (s === "ready" || s === "ok") {
      setCameraBlocked(false);
      cameraDisabledReportedRef.current = false;
    }

    if (s === "no-face") {
      triggerWarning("No face detected - ensure you are visible to the camera", "warning");
      sendEvent("FaceNotDetected");
    } else if (s === "multiple") {
      triggerWarning("Multiple faces detected in camera view", "warning");
      sendEvent("MultipleFacesDetected");
    }
  }, [isPractice, sendEvent, triggerWarning]);

  useEffect(() => {
    const tabDetect  = attempt?.tabSwitchDetection  !== false;
    const focusDetect = attempt?.focusLossDetection !== false;
    const maxTabs    = attempt?.maxTabSwitches  ?? 3;
    const maxFocus   = attempt?.maxFocusLosses  ?? 5;

    const onVis = () => {
      if (!document.hidden || !tabDetect) return;
      if (!isPractice) sendEvent("TabSwitch");
      setTabSwitches(n => {
        const next = n + 1;
        triggerWarning(
          `Tab switch detected (${next})`,
          next >= maxTabs ? "critical" : next >= Math.ceil(maxTabs / 2) ? "warning" : "clean"
        );
        return next;
      });
    };
    const onBlur = () => {
      if (!focusDetect) return;
      if (!isPractice) sendEvent("FocusLoss");
      setFocusLoss(n => {
        const next = n + 1;
        if (next > 2) triggerWarning(`Focus lost (${next} times)`, next >= maxFocus ? "critical" : "warning");
        return next;
      });
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", onBlur);
    return () => { document.removeEventListener("visibilitychange", onVis); window.removeEventListener("blur", onBlur); };
  }, [attempt, isPractice, sendEvent, triggerWarning]);

  // Reset the per-question timer whenever the active question changes.
  useEffect(() => {
    activeSinceRef.current = Date.now();
  }, [current, adaptiveQuestion]);

  // Returns seconds spent on the active question since the last checkpoint and
  // resets the checkpoint. Returns 0 when TrackTimePerQuestion is disabled.
  const takeQuestionTime = useCallback(() => {
    if (attempt?.trackTimePerQuestion === false) return 0;
    const now = Date.now();
    const delta = Math.max(0, Math.round((now - activeSinceRef.current) / 1000));
    activeSinceRef.current = now;
    return delta;
  }, [attempt]);

  // ── Save answer ───────────────────────────────────────────────────────────
  async function selectOption(questionId: string, optionId: string) {
    // Resolve question type from the normal list or the adaptive slot
    const q = questions.find(q => q.questionId === questionId)
      ?? (adaptiveQuestion?.questionId === questionId ? adaptiveQuestion : undefined);

    const isMultiple = q?.type === "MultipleChoice";
    let next: string[];

    if (isMultiple) {
      // Checkbox toggle: add if not present, remove if already selected
      const prev = answers[questionId] ?? [];
      next = prev.includes(optionId)
        ? prev.filter(x => x !== optionId)
        : [...prev, optionId];
    } else {
      // Radio: only one selection allowed
      next = [optionId];
    }

    setAnswers(p => ({ ...p, [questionId]: next }));

    // AnswerChanged: only when a previous answer existed and the set changed
    // (TrackAnswerChanges, real attempts only — never first selection / practice).
    const newSig = next.slice().sort().join(",");
    const prevSig = lastSavedSigRef.current[questionId];
    if (attempt?.trackAnswerChanges !== false && !isPractice
      && prevSig !== undefined && prevSig !== newSig) {
      sendEvent("AnswerChanged");
    }
    lastSavedSigRef.current[questionId] = newSig;

    if (attemptIdRef.current) {
      const timeSpentSeconds = takeQuestionTime();
      const payload = isMultiple
        ? { questionId, selectedOptionId: null, selectedOptionIds: next, textAnswer: null, timeSpentSeconds }
        : { questionId, selectedOptionId: next[0] ?? null, selectedOptionIds: undefined, textAnswer: null, timeSpentSeconds };
      await api.post(ENDPOINTS.CANDIDATE.SAVE_ANSWER(attemptIdRef.current), payload).catch(() => { });
    }
  }

  // ── Text answer helper (OpenEnded / Scenario / Coding) ────────────────────
  function isTextType(type: string) {
    return type === "OpenEnded" || type === "Scenario" || type === "Coding";
  }

  function handleTextAnswer(questionId: string, text: string) {
    setTextAnswers(prev => ({ ...prev, [questionId]: text }));
    // Debounce server save by 1 s to avoid flooding the API on every keystroke
    if (textSaveTimers.current[questionId])
      clearTimeout(textSaveTimers.current[questionId]);
    textSaveTimers.current[questionId] = setTimeout(async () => {
      if (!attemptIdRef.current) return;
      await api.post(ENDPOINTS.CANDIDATE.SAVE_ANSWER(attemptIdRef.current), {
        questionId,
        selectedOptionId: null,
        selectedOptionIds: null,
        textAnswer: text,
        timeSpentSeconds: takeQuestionTime(),
      }).catch(() => { });
    }, 1000);
  }

  // Clean up any pending debounce timers on unmount
  useEffect(() => {
    return () => { Object.values(textSaveTimers.current).forEach(clearTimeout); };
  }, []);

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = useCallback(async () => {
    if (!attemptIdRef.current) return;
    const submitUrl = isPractice
      ? ENDPOINTS.CANDIDATE.SUBMIT_PRACTICE(attemptIdRef.current)
      : ENDPOINTS.CANDIDATE.SUBMIT_ATTEMPT(attemptIdRef.current);
    await api.post(submitUrl).catch(() => { });
    navigate(`/candidate/results/${attemptIdRef.current}`);
  }, [isPractice, navigate]);

  // Auto-submit when violation counts exceed config limits
  useEffect(() => {
    if (!attempt?.autoSubmitOnViolation || isPractice || !attemptIdRef.current) return;
    if (tabSwitches > (attempt.maxTabSwitches ?? 3)) handleSubmit();
  }, [tabSwitches, attempt, isPractice, handleSubmit]);

  useEffect(() => {
    if (!attempt?.autoSubmitOnViolation || isPractice || !attemptIdRef.current) return;
    if (focusLoss > (attempt.maxFocusLosses ?? 5)) handleSubmit();
  }, [focusLoss, attempt, isPractice, handleSubmit]);

  // ── Helpers ───────────────────────────────────────────────────────────────
  function fmt(s: number) { const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, "0")}`; }
  const isTimeLow = timeLeft < 300;
  const intBg = integrity === "critical" ? "#dc2626" : integrity === "warning" ? "#d97706" : "#16a34a";
  const q = questions[current];
  // For adaptive mode use the server-selected question; normal mode uses the indexed list.
  const activeQ = isAdaptive ? adaptiveQuestion : q;

  if (loading) return <div className={styles.fullscreenCenter}>Starting assessment…</div>;
  if (error) return <div className={styles.fullscreenCenter}><p>⚠ {error}</p><button onClick={() => navigate(-1)} className={styles.goBackBtn}>Go Back</button></div>;

  // Adaptive: show spinner while fetching next question
  if (isAdaptive && adaptiveNextLoading)
    return <div className={styles.fullscreenCenter}>Loading next question…</div>;

  // Adaptive: all questions answered — show completion + submit state
  if (isAdaptive && adaptiveFinished) {
    return (
      <div ref={containerRef} className={styles.page}>
        <header className={styles.header}>
          <div className={styles.headerTop}>
            <div className={styles.headerLeft}>
              <span className={styles.assessTitle}>Assessment</span>
              <span className={styles.questionCount}>All questions answered</span>
            </div>
            <div className={styles.headerRight}>
              <div className={`${styles.timer} ${isTimeLow ? styles.timerLow : ""}`}>
                <ClockIcon size={15} className={isTimeLow ? styles.timerIconRed : styles.timerIcon} />
                <span className={`${styles.timerText} ${isTimeLow ? styles.timerTextRed : ""}`}>{fmt(timeLeft)}</span>
              </div>
              <button onClick={() => setShowSubmit(true)} className={styles.submitBtn}>Submit</button>
            </div>
          </div>
          <div className={styles.progressBar}><div className={styles.progressFill} style={{ width: "100%" }} /></div>
        </header>
        <div className={styles.main}>
          <div className={styles.questionCard} style={{ textAlign: "center", padding: "3rem 2rem" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>✅</div>
            <h2 className={styles.questionText}>All {adaptiveAnsweredCount} adaptive questions completed!</h2>
            <p style={{ color: "#64748b", marginTop: "0.5rem", marginBottom: "2rem" }}>
              You have answered all questions in this adaptive assessment. Submit when ready.
            </p>
            <button onClick={handleSubmit} className={styles.submitBtn} style={{ padding: "0.75rem 2rem", fontSize: "1rem" }}>
              Submit Assessment
            </button>
          </div>
        </div>
        {showSubmit && (
          <div className={styles.modalBackdrop}>
            <div className={styles.modal}>
              <h2 className={styles.modalTitle}>Submit Assessment?</h2>
              <div className={styles.modalStats}>
                <div className={styles.mStat}><div className={styles.mStatNum}>{adaptiveAnsweredCount}</div><div className={styles.mStatLabel}>Answered</div></div>
              </div>
              <div className={styles.modalBtns}>
                <button onClick={() => setShowSubmit(false)} className={styles.modalCancel}>Continue Exam</button>
                <button onClick={handleSubmit} className={styles.modalSubmit}>Submit Now</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!activeQ) return <div className={styles.fullscreenCenter}>No questions available.</div>;

  const selectedOpts = answers[activeQ.questionId] ?? [];
  const isFlagged = flagged.has(current);
  // Count answered questions across both MCQ (options) and text types
  const answeredCount = questions.filter(qq =>
    isTextType(qq.type)
      ? !!textAnswers[qq.questionId]?.trim()
      : (answers[qq.questionId]?.length ?? 0) > 0
  ).length;
  const unansweredManual = questions.filter(qq =>
    isTextType(qq.type) && !textAnswers[qq.questionId]?.trim()
  ).length;

  return (
    <div ref={containerRef} className={styles.page}>
      {cameraBlocked && (
        <div className={`${styles.warningBanner} ${styles.warnRed}`}>
          <AlertTriangleIcon size={18} /> Camera access is required for this assessment. Use Retry in the Camera Monitor panel.
        </div>
      )}
      {showWarning && !cameraBlocked && <div className={`${styles.warningBanner} ${integrity === "critical" ? styles.warnRed : styles.warnAmber}`}><AlertTriangleIcon size={18} /> {warningMsg}</div>}

      <header className={styles.header}>
        <div className={styles.headerTop}>
          <div className={styles.headerLeft}>
            <span className={styles.assessTitle}>{"Assessment"}</span>
            <span className={styles.questionCount}>
              {isAdaptive
                ? `Adaptive question ${adaptiveAnsweredCount + 1}`
                : `Question ${current + 1} / ${questions.length}`}
            </span>
          </div>
          <div className={styles.headerRight}>
            <div className={styles.integrityBadge} style={{ background: intBg }}><ShieldCheckIcon size={14} /><span>Tabs: {tabSwitches}</span></div>
            <div className={`${styles.timer} ${isTimeLow ? styles.timerLow : ""}`}><ClockIcon size={15} className={isTimeLow ? styles.timerIconRed : styles.timerIcon} /><span className={`${styles.timerText} ${isTimeLow ? styles.timerTextRed : ""}`}>{fmt(timeLeft)}</span></div>
            <button onClick={() => setShowSubmit(true)} className={styles.submitBtn}>Submit</button>
          </div>
        </div>
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{
            width: isAdaptive
              ? `${Math.min(adaptiveAnsweredCount * 8, 90)}%`
              : `${questions.length > 0 ? (answeredCount / questions.length) * 100 : 0}%`
          }} />
        </div>
      </header>

      <div className={styles.main}>
        <div className={styles.questionCard}>
          <h2 className={styles.questionText}>{activeQ.text}</h2>

          {/* Code snippet shown above the answer area for Coding questions */}
          {activeQ.type === "Coding" && activeQ.codeSnippet && (
            <pre style={{
              background: "#1e293b", color: "#e2e8f0", borderRadius: 8,
              padding: "1rem", fontSize: "0.82rem", overflowX: "auto",
              marginBottom: "0.75rem", fontFamily: "monospace",
            }}>{activeQ.codeSnippet}</pre>
          )}

          {isTextType(activeQ.type) ? (
            /* Text-answer area for OpenEnded / Scenario / Coding */
            <div>
              <p style={{ fontSize: "0.82rem", color: "#6366f1", marginBottom: "0.5rem", fontWeight: 500 }}>
                {activeQ.type === "Coding"
                  ? "✍ Write your code solution below"
                  : "✍ Type your answer below"}
              </p>
              <p style={{ fontSize: "0.75rem", color: "#94a3b8", marginBottom: "0.5rem" }}>
                Your response will be reviewed and scored by HR after submission.
              </p>
              <textarea
                value={textAnswers[activeQ.questionId] ?? ""}
                onChange={e => handleTextAnswer(activeQ.questionId, e.target.value)}
                placeholder={
                  activeQ.type === "Coding"
                    ? "// Write your solution here..."
                    : "Type your answer here..."
                }
                spellCheck={activeQ.type !== "Coding"}
                style={{
                  width: "100%", minHeight: activeQ.type === "Coding" ? 220 : 140,
                  padding: "0.75rem", borderRadius: 8, border: "1.5px solid #e2e8f0",
                  fontSize: activeQ.type === "Coding" ? "0.85rem" : "0.9rem",
                  fontFamily: activeQ.type === "Coding" ? "monospace" : "inherit",
                  lineHeight: 1.6, resize: "vertical", outline: "none",
                  color: "#1f2937",
                  background: activeQ.type === "Coding" ? "#f8fafc" : "white",
                  transition: "border-color 0.15s",
                  boxSizing: "border-box",
                }}
                onFocus={e => {
                  e.target.style.borderColor = "#6366f1";
                  // Capture baseline to detect a change on blur (TrackAnswerChanges)
                  textFocusBaselineRef.current[activeQ.questionId] = textAnswers[activeQ.questionId] ?? "";
                }}
                onBlur={e => {
                  e.target.style.borderColor = "#e2e8f0";
                  const baseline = textFocusBaselineRef.current[activeQ.questionId];
                  const curr = textAnswers[activeQ.questionId] ?? "";
                  // Log once per focus/blur cycle, only when a previously non-empty
                  // answer was actually edited (real attempts only).
                  if (attempt?.trackAnswerChanges !== false && !isPractice
                    && baseline !== undefined && baseline !== "" && curr !== baseline) {
                    sendEvent("AnswerChanged");
                  }
                }}
              />
            </div>
          ) : (
            /* Option-selection area for SingleChoice / MultipleChoice */
            <>
              {activeQ.type === "MultipleChoice" && (
                <p style={{ fontSize: "0.82rem", color: "#6366f1", marginBottom: "0.75rem", fontWeight: 500 }}>
                  ☑ Select all that apply
                </p>
              )}
              <div className={styles.options}>
                {activeQ.options.map(opt => {
                  const sel = selectedOpts.includes(opt.id);
                  const isMultiple = activeQ.type === "MultipleChoice";
                  return (
                    <button key={opt.id} onClick={() => selectOption(activeQ.questionId, opt.id)} className={`${styles.option} ${sel ? styles.optionSelected : ""}`}>
                      {isMultiple ? (
                        // Checkbox indicator for MultipleChoice
                        <div style={{
                          width: 18, height: 18, borderRadius: 4, flexShrink: 0,
                          border: sel ? "2px solid #6366f1" : "2px solid #cbd5e1",
                          background: sel ? "#6366f1" : "white",
                          display: "flex", alignItems: "center", justifyContent: "center"
                        }}>
                          {sel && <span style={{ color: "white", fontSize: "11px", fontWeight: "bold", lineHeight: 1 }}>✓</span>}
                        </div>
                      ) : (
                        // Radio indicator for SingleChoice
                        <div className={`${styles.radioOuter} ${sel ? styles.radioOuterOn : ""}`}>{sel && <div className={styles.radioDot} />}</div>
                      )}
                      <span className={styles.optionText}>{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
          <div className={styles.navRow}>
            {isAdaptive ? (
              // Adaptive: no Previous; Next saves current answer then fetches the next question
              <>
                <span />
                <button onClick={() => setFlagged(prev => { const s = new Set(prev); s.has(current) ? s.delete(current) : s.add(current); return s; })} className={`${styles.flagBtnOff} ${isFlagged ? styles.flagBtnOn : ""}`}><FlagIcon size={16} />{isFlagged ? "Flagged" : "Flag for Review"}</button>
                <button
                  onClick={async () => {
                    setAdaptiveAnsweredCount(c => c + 1);
                    setAdaptiveNextLoading(true);
                    try {
                      const nextQ = await api.get<AttemptQuestion | null>(
                        ENDPOINTS.CANDIDATE.NEXT_QUESTION(attemptIdRef.current)
                      );
                      if (!nextQ) setAdaptiveFinished(true);
                      else { setAdaptiveQuestion(nextQ); }
                    } catch { setAdaptiveFinished(true); }
                    finally { setAdaptiveNextLoading(false); }
                  }}
                  className={styles.navBtnNext}
                >
                  Next <ChevronRightIcon size={16} />
                </button>
              </>
            ) : (
              // Normal: full prev/flag/next navigation over the question list
              <>
                <button onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0} className={styles.navBtn}><ChevronLeftIcon size={16} /> Previous</button>
                <button onClick={() => setFlagged(prev => { const s = new Set(prev); s.has(current) ? s.delete(current) : s.add(current); return s; })} className={`${styles.flagBtnOff} ${isFlagged ? styles.flagBtnOn : ""}`}><FlagIcon size={16} />{isFlagged ? "Flagged" : "Flag for Review"}</button>
                <button onClick={() => setCurrent(c => Math.min(questions.length - 1, c + 1))} disabled={current === questions.length - 1} className={styles.navBtnNext}>Next <ChevronRightIcon size={16} /></button>
              </>
            )}
          </div>
        </div>

        <div className={styles.rightPanel}>
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Progress</h3>
            {isAdaptive ? (
              <div className={styles.progressMeta}>
                <span className={styles.progressNum}>{adaptiveAnsweredCount}</span>
                <span className={styles.progressLabel}>answered (adaptive)</span>
              </div>
            ) : (
              <div className={styles.progressMeta}>
                <span className={styles.progressNum}>{answeredCount}/{questions.length}</span>
                <span className={styles.progressLabel}>answered</span>
              </div>
            )}
          </div>
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Questions</h3>
            {isAdaptive ? (
              <div className={styles.progressMeta} style={{ flexDirection: "column", gap: "0.25rem" }}>
                <span style={{ fontSize: "2rem", fontWeight: 700, color: "#6366f1" }}>{adaptiveAnsweredCount + 1}</span>
                <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Current question</span>
                <span style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: "0.5rem" }}>
                  Adaptive mode — questions are selected based on your performance
                </span>
              </div>
            ) : (
              <div className={styles.navGrid}>
                {questions.map((_, idx) => {
                  const qq = questions[idx];
                  const isAns = isTextType(qq.type)
                    ? !!textAnswers[qq.questionId]?.trim()
                    : (answers[qq.questionId]?.length ?? 0) > 0;
                  const isFlg = flagged.has(idx);
                  return <button key={idx} onClick={() => setCurrent(idx)} className={`${styles.navGridBtn} ${idx === current ? styles.navCurrent : isFlg ? styles.navFlagged : isAns ? styles.navAnswered : styles.navUnanswered}`}>{idx + 1}</button>;
                })}
              </div>
            )}
          </div>
          {!isPractice && attempt?.cameraEnabled && (
            <div className={styles.panel}><h3 className={styles.panelTitle}>Camera Monitor</h3>
              <FaceMonitor onStatus={handleFaceMonitorStatus} />
            </div>
          )}
        </div>
      </div>

      {showSubmit && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modal}>
            <h2 className={styles.modalTitle}>Submit Assessment?</h2>
            <div className={styles.modalStats}>
              {isAdaptive ? (
                <div className={styles.mStat}>
                  <div className={styles.mStatNum}>{adaptiveAnsweredCount}</div>
                  <div className={styles.mStatLabel}>Answered</div>
                </div>
              ) : (
                <>
                  <div className={styles.mStat}><div className={styles.mStatNum}>{answeredCount}</div><div className={styles.mStatLabel}>Answered</div></div>
                  <div className={styles.mStat}><div className={`${styles.mStatNum} ${styles.mStatAmber}`}>{flagged.size}</div><div className={styles.mStatLabel}>Flagged</div></div>
                  <div className={styles.mStat}><div className={`${styles.mStatNum} ${questions.length - answeredCount > 0 ? styles.mStatRed : ""}`}>{questions.length - answeredCount}</div><div className={styles.mStatLabel}>Unanswered</div></div>
                </>
              )}
            </div>
            {!isAdaptive && unansweredManual > 0 && (
              <p style={{ fontSize: "0.8rem", color: "#d97706", margin: "0 0 8px", textAlign: "center", padding: "0 8px" }}>
                📝 {unansweredManual} open-ended/coding question{unansweredManual !== 1 ? "s are" : " is"} unanswered — {unansweredManual !== 1 ? "they" : "it"} will receive 0 if submitted blank.
              </p>
            )}
            <div className={styles.modalBtns}>
              <button onClick={() => setShowSubmit(false)} className={styles.modalCancel}>Continue Exam</button>
              <button onClick={handleSubmit} className={styles.modalSubmit}>Submit Now</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

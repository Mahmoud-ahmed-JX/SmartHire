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


type FaceStatus = "loading" | "checking" | "ok" | "no-face" | "multiple" | "camera-denied";

function FaceMonitor({ onStatus }: { onStatus: (s: FaceStatus) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [status, setStatus] = useState<FaceStatus>("loading");

  useEffect(() => {
    let stream: MediaStream | null = null;

    async function init() {
      // 1. Load models from /public/models/
      try {
        const MODEL_URL = "/models";
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        ]);
      } catch {
        setStatus("camera-denied");
        onStatus("camera-denied");
        return;
      }

      // 2. Request webcam
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await new Promise<void>(res => {
            if (videoRef.current) videoRef.current.onloadedmetadata = () => res();
          });
        }
        setStatus("checking");
      } catch {
        setStatus("camera-denied");
        onStatus("camera-denied");
        return;
      }

      // 3. Start detection loop every 2 seconds
      intervalRef.current = setInterval(async () => {
        if (!videoRef.current) return;

        const detections = await faceapi
          .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
          .withFaceLandmarks();

        let next: FaceStatus;
        if (detections.length === 0) {
          next = "no-face";
        } else if (detections.length > 1) {
          next = "multiple";
        } else {
          next = "ok";
        }

        setStatus(next);
        onStatus(next);
      }, 2000);
    }

    init();

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      stream?.getTracks().forEach(t => t.stop());
    };
  }, [onStatus]);

  // Overlay canvas on video for debugging (optional — remove in production)
  const COLOR: Record<FaceStatus, string> = {
    loading: "#94a3b8",
    checking: "#f59e0b",
    ok: "#22c55e",
    "no-face": "#ef4444",
    multiple: "#ef4444",
    "camera-denied": "#71717a",
  };
  const LABEL: Record<FaceStatus, string> = {
    loading: "Loading models...",
    checking: "Initializing...",
    ok: "Face detected ✓",
    "no-face": "No face detected!",
    multiple: "Multiple faces!",
    "camera-denied": "Camera unavailable",
  };

  return (
    <div style={{ position: "relative", borderRadius: 8, overflow: "hidden", background: "#0f172a" }}>
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        style={{ width: "100%", display: "block", maxHeight: 120, objectFit: "cover" }}
      />
      <div style={{
        background: COLOR[status],
        color: "#fff",
        fontSize: 11,
        textAlign: "center",
        padding: "4px 8px",
      }}>
        {LABEL[status]}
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
  const containerRef = useRef<HTMLDivElement>(null);

  const [attempt, setAttempt] = useState<AssessmentAttempt | null>(null);
  const [cameraRequired, setCameraRequired] = useState(false);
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

  // ── Start attempt on mount ────────────────────────────────────────────────
  useEffect(() => {
    if (!id) return;
    const startUrl = isPractice
      ? ENDPOINTS.CANDIDATE.START_PRACTICE(id)
      : ENDPOINTS.CANDIDATE.START_ASSESSMENT(id);
    api.post<AssessmentAttempt>(startUrl)
      .then(a => {
        setAttempt(a);
        attemptIdRef.current = a.attemptId;
        setQuestions(a.questions ?? []);
        const expiresAt = new Date(a.expiresAt).getTime();
        setTimeLeft(a.secondsRemaining ?? Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)));
        setLoading(false);
        // Enter fullscreen
        containerRef.current?.requestFullscreen?.().catch(() => { });
      })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [id, isPractice]);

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

  useEffect(() => {
    const onVis = () => {
      if (!document.hidden) return;
      sendEvent("TabSwitch");
      setTabSwitches(n => { const next = n + 1; triggerWarning(`Tab switch detected (${next})`, next >= 5 ? "critical" : next >= 3 ? "warning" : "clean"); return next; });
    };
    const onBlur = () => {
      sendEvent("FocusLoss");
      setFocusLoss(n => { const next = n + 1; if (next > 2) triggerWarning(`Focus lost (${next} times)`, next >= 5 ? "critical" : "warning"); return next; });
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", onBlur);
    return () => { document.removeEventListener("visibilitychange", onVis); window.removeEventListener("blur", onBlur); };
  }, [sendEvent, triggerWarning]);

  // ── Save answer ───────────────────────────────────────────────────────────
  async function selectOption(questionId: string, optionId: string) {
    const q = questions.find(q => q.questionId === questionId);
    let next: string[];
    if (q?.type === "SingleChoice") {
      next = [optionId];
    } else {
      const prev = answers[questionId] ?? [];
      next = prev.includes(optionId) ? prev.filter(x => x !== optionId) : [...prev, optionId];
    }
    setAnswers(p => ({ ...p, [questionId]: next }));
    if (attemptIdRef.current) {
      await api.post(ENDPOINTS.CANDIDATE.SAVE_ANSWER(attemptIdRef.current), { questionId, selectedOptionId: next[0] ?? null, textAnswer: null, timeSpentSeconds: 0 }).catch(() => { });
    }
  }

  // ── Submit ────────────────────────────────────────────────────────────────
  async function handleSubmit() {
    if (!attemptIdRef.current) return;
    const submitUrl = isPractice
      ? ENDPOINTS.CANDIDATE.SUBMIT_PRACTICE(attemptIdRef.current)
      : ENDPOINTS.CANDIDATE.SUBMIT_ATTEMPT(attemptIdRef.current);
    await api.post(submitUrl).catch(() => { });
    navigate(`/candidate/results/${attemptIdRef.current}`);
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  function fmt(s: number) { const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, "0")}`; }
  const isTimeLow = timeLeft < 300;
  const intBg = integrity === "critical" ? "#dc2626" : integrity === "warning" ? "#d97706" : "#16a34a";
  const q = questions[current];

  if (loading) return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0f172a", color: "#fff" }}>Starting assessment…</div>;
  if (error) return <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#0f172a", color: "#fff", gap: 16 }}><p>⚠ {error}</p><button onClick={() => navigate(-1)} style={{ padding: "8px 20px", background: "#3b82f6", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" }}>Go Back</button></div>;
  if (!q) return <div style={{ minHeight: "100vh", background: "#0f172a", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>No questions available.</div>;

  const selectedOpts = answers[q.questionId] ?? [];
  const isFlagged = flagged.has(current);

  return (
    <div ref={containerRef} className={styles.page}>
      {showWarning && <div className={`${styles.warningBanner} ${integrity === "critical" ? styles.warnRed : styles.warnAmber}`}><AlertTriangleIcon size={18} /> {warningMsg}</div>}

      <header className={styles.header}>
        <div className={styles.headerTop}>
          <div className={styles.headerLeft}>
            <span className={styles.assessTitle}>{"Assessment"}</span>
            <span className={styles.questionCount}>Question {current + 1} / {questions.length}</span>
          </div>
          <div className={styles.headerRight}>
            <div className={styles.integrityBadge} style={{ background: intBg }}><ShieldCheckIcon size={14} /><span>Tabs: {tabSwitches}</span></div>
            <div className={`${styles.timer} ${isTimeLow ? styles.timerLow : ""}`}><ClockIcon size={15} className={isTimeLow ? styles.timerIconRed : styles.timerIcon} /><span className={`${styles.timerText} ${isTimeLow ? styles.timerTextRed : ""}`}>{fmt(timeLeft)}</span></div>
            <button onClick={() => setShowSubmit(true)} className={styles.submitBtn}>Submit</button>
          </div>
        </div>
        <div className={styles.progressBar}><div className={styles.progressFill} style={{ width: `${(Object.keys(answers).length / questions.length) * 100}%` }} /></div>
      </header>

      <div className={styles.main}>
        <div className={styles.questionCard}>
          <h2 className={styles.questionText}>{q.text}</h2>
          <div className={styles.options}>
            {q.options.map(opt => {
              const sel = selectedOpts.includes(opt.id);
              return (
                <button key={opt.id} onClick={() => selectOption(q.questionId, opt.id)} className={`${styles.option} ${sel ? styles.optionSelected : ""}`}>
                  <div className={`${styles.radioOuter} ${sel ? styles.radioOuterOn : ""}`}>{sel && <div className={styles.radioDot} />}</div>
                  <span className={styles.optionText}>{opt.text}</span>
                </button>
              );
            })}
          </div>
          <div className={styles.navRow}>
            <button onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0} className={styles.navBtn}><ChevronLeftIcon size={16} /> Previous</button>
            <button onClick={() => setFlagged(prev => { const s = new Set(prev); s.has(current) ? s.delete(current) : s.add(current); return s; })} className={`${styles.flagBtnOff} ${isFlagged ? styles.flagBtnOn : ""}`}><FlagIcon size={16} />{isFlagged ? "Flagged" : "Flag for Review"}</button>
            <button onClick={() => setCurrent(c => Math.min(questions.length - 1, c + 1))} disabled={current === questions.length - 1} className={styles.navBtnNext}>Next <ChevronRightIcon size={16} /></button>
          </div>
        </div>

        <div className={styles.rightPanel}>
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Progress</h3>
            <div className={styles.progressMeta}><span className={styles.progressNum}>{Object.keys(answers).length}/{questions.length}</span><span className={styles.progressLabel}>answered</span></div>
          </div>
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Questions</h3>
            <div className={styles.navGrid}>
              {questions.map((_, idx) => {
                const isAns = answers[questions[idx].questionId]?.length > 0;
                const isFlg = flagged.has(idx);
                return <button key={idx} onClick={() => setCurrent(idx)} className={`${styles.navGridBtn} ${idx === current ? styles.navCurrent : isFlg ? styles.navFlagged : isAns ? styles.navAnswered : styles.navUnanswered}`}>{idx + 1}</button>;
              })}
            </div>
          </div>
          <div className={styles.panel}><h3 className={styles.panelTitle}>Camera Monitor</h3>// This is already in TakeAssessment.tsx — verify it exists:
            <FaceMonitor
              onStatus={(s) => {
                if (s === "camera-denied") {
                  setCameraBlocked(true);
                  // Optionally block the assessment:
                  setError("Camera access is required for this assessment.");
                }
                if (s === "no-face" || s === "multiple") {
                  triggerWarning(
                    s === "no-face"
                      ? "⚠ No face detected — ensure you are visible to the camera"
                      : "⚠ Multiple faces detected in camera view",
                    "warning"
                  );
                  // Send to backend for HR review
                  sendEvent("SuspiciousActivity");
                }
              }}
            /></div>
        </div>
      </div>

      {showSubmit && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modal}>
            <h2 className={styles.modalTitle}>Submit Assessment?</h2>
            <div className={styles.modalStats}>
              <div className={styles.mStat}><div className={styles.mStatNum}>{Object.keys(answers).length}</div><div className={styles.mStatLabel}>Answered</div></div>
              <div className={styles.mStat}><div className={`${styles.mStatNum} ${styles.mStatAmber}`}>{flagged.size}</div><div className={styles.mStatLabel}>Flagged</div></div>
              <div className={styles.mStat}><div className={`${styles.mStatNum} ${questions.length - Object.keys(answers).length > 0 ? styles.mStatRed : ""}`}>{questions.length - Object.keys(answers).length}</div><div className={styles.mStatLabel}>Unanswered</div></div>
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

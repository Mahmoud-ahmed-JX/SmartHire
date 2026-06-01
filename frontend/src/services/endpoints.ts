/**
 * endpoints.ts
 *
 * Every backend URL in one place.
 * Import ENDPOINTS wherever you make API calls.
 * Never write URL strings directly in a component.
 */

export const ENDPOINTS = {
  AUTH: {
    LOGIN:               "/auth/login",
    LOGOUT:              "/auth/logout",
    REFRESH_TOKEN:       "/auth/refresh-token",
    REGISTER_CANDIDATE:  "/auth/register/candidate",
    REGISTER_COMPANY:    "/auth/register/company",
    FORGOT_PASSWORD:     "/auth/forgot-password",
    RESET_PASSWORD:      "/auth/reset-password",
    CHANGE_PASSWORD:     "/auth/change-password",
    GOOGLE:              "/auth/google",
  },

  CANDIDATE: {
    PROFILE:                      "/candidate/profile",
    DOCUMENTS:                    "/candidate/documents",
    UPLOAD_CV:                    "/candidate/documents/cv",
    SET_DEFAULT_DOCUMENT: (id: string) => `/candidate/documents/${id}/set-default`,
    APPLICATIONS:                 "/candidate/applications",
    APPLICATION:        (id: string) => `/candidate/applications/${id}`,
    APPLICATION_TIMELINE: (id: string) => `/candidate/applications/${id}/timeline`,
    WITHDRAW:           (id: string) => `/candidate/applications/${id}/withdraw`,
    AVAILABLE_ASSESSMENTS:        "/candidate/assessments/available",
    START_ASSESSMENT:   (id: string, campaignId?: string) =>
      campaignId
        ? `/candidate/assessments/${id}/start?campaignId=${campaignId}`
        : `/candidate/assessments/${id}/start`,
    ATTEMPT:            (id: string) => `/candidate/attempts/${id}`,
    SAVE_ANSWER:        (id: string) => `/candidate/attempts/${id}/answers`,
    NEXT_QUESTION:      (id: string) => `/candidate/attempts/${id}/next-question`,
    BEHAVIOR_EVENT:     (id: string) => `/candidate/attempts/${id}/behavior-events`,
    SUBMIT_ATTEMPT:     (id: string) => `/candidate/attempts/${id}/submit`,
    ATTEMPT_RESULT:     (id: string) => `/candidate/attempts/${id}/result`,
    PRACTICE_LIST:                "/candidate/practice/assessments",
    START_PRACTICE:     (id: string) => `/candidate/practice/${id}/start`,
    SUBMIT_PRACTICE:    (id: string) => `/candidate/practice/attempts/${id}/submit`,
    PRACTICE_HISTORY:             "/candidate/practice/history",
    READINESS_SCORE:              "/candidate/readiness-score",
    SKILL_GAP_ANALYSIS:           "/candidate/skill-gap-analysis",
    RECOMMENDATIONS:              "/candidate/recommendations",
    PROGRESS_HISTORY:             "/candidate/progress-history",
    SETTINGS:                     "/candidate/settings",
    SAVED_JOBS:                   "/candidate/saved-jobs",
    SAVED_JOB:          (campaignId: string) => `/candidate/saved-jobs/${campaignId}`,
  },

  JOBS: {
    LIST:        "/jobs",
    DETAIL:      (id: string) => `/jobs/${id}`,
    RECOMMENDED: "/jobs/recommended",
    APPLY:       (id: string) => `/jobs/${id}/apply`,
  },

  HR: {
    DASHBOARD:         "/hr/dashboard",
    RECENT_APPLICANTS: "/hr/recent-applicants",
    COMPANY:           "/hr/company",
    UPLOAD_LOGO:       "/hr/company/logo",

    CAMPAIGNS:            "/hr/campaigns",
    CAMPAIGN:    (id: string) => `/hr/campaigns/${id}`,
    PUBLISH:     (id: string) => `/hr/campaigns/${id}/publish`,
    CLOSE:       (id: string) => `/hr/campaigns/${id}/close`,
    APPLICANTS:  (id: string) => `/hr/campaigns/${id}/applicants`,
    APPLICANT:   (cId: string, aId: string) => `/hr/campaigns/${cId}/applicants/${aId}`,
    UPDATE_APPLICANT_STATUS: (cId: string, aId: string) => `/hr/campaigns/${cId}/applicants/${aId}/status`,
    CAMPAIGN_ANALYTICS: (id: string) => `/hr/campaigns/${id}/analytics`,

    THRESHOLD_RULES:       (id: string) => `/hr/campaigns/${id}/threshold-rules`,
    APPLY_THRESHOLDS:      (id: string) => `/hr/campaigns/${id}/apply-thresholds`,
    RANKED_SHORTLIST:      (id: string) => `/hr/campaigns/${id}/ranked-shortlist`,
    GENERATE_RANKING:      (id: string) => `/hr/campaigns/${id}/generate-ranking`,
    COMPARE:               (id: string) => `/hr/campaigns/${id}/compare-candidates`,
    BEHAVIORAL_FLAGS:      (id: string) => `/hr/campaigns/${id}/behavioral-flags`,
    RESOLVE_FLAG:          (id: string) => `/hr/behavioral-flags/${id}/resolve`,

    LINK_ASSESSMENT:       (id: string) => `/hr/campaigns/${id}/assessments/link`,
    ASSESSMENT_LINK_CONFIG:(id: string) => `/hr/campaigns/${id}/assessments/config`,
    UNLINK_ASSESSMENT:     (id: string) => `/hr/campaigns/${id}/assessments/unlink`,
    NOTIFY_APPLICANTS:     (id: string) => `/hr/campaigns/${id}/assessments/notify-applicants`,

    SETTINGS: "/hr/settings",

    ASSESSMENTS:           "/hr/assessments",
    ASSESSMENT:  (id: string) => `/hr/assessments/${id}`,
    PUBLISH_ASSESSMENT: (id: string) => `/hr/assessments/${id}/publish`,
    ARCHIVE_ASSESSMENT: (id: string) => `/hr/assessments/${id}/archive`,
    DUPLICATE_ASSESSMENT: (id: string) => `/hr/assessments/${id}/duplicate`,
    ASSESSMENT_LINKED_CAMPAIGNS: (id: string) => `/hr/assessments/${id}/linked-campaigns`,
    SECTIONS:    (id: string) => `/hr/assessments/${id}/sections`,
    SECTION:     (id: string) => `/hr/assessment-sections/${id}`,
    QUESTIONS:   (id: string) => `/hr/assessment-sections/${id}/questions`,

    PDF_UPLOAD:      "/hr/pdf-extraction/upload",
    PDF_STATUS:      (id: string) => `/hr/pdf-extraction/${id}`,
    PDF_QUESTIONS:   (id: string) => `/hr/pdf-extraction/${id}/draft-questions`,
    PDF_CONVERT:     (jobId: string, sectionId: string) => `/hr/pdf-extraction/${jobId}/sections/${sectionId}/convert-selected-to-questions`,

    ANTI_CHEAT: "/hr/anti-cheat/config",

    // Manual grading
    PENDING_GRADING:         "/hr/grading/pending-attempts",
    GRADING_ATTEMPT_ANSWERS: (id: string) => `/hr/grading/attempts/${id}/answers`,
    GRADE_ANSWER:            (attemptId: string, answerId: string) => `/hr/grading/attempts/${attemptId}/answers/${answerId}`,
    BATCH_GRADE_ANSWERS:     (attemptId: string) => `/hr/grading/attempts/${attemptId}/answers/batch`,

    ANALYTICS_OVERVIEW:           "/hr/analytics/overview",
    ANALYTICS_CAMPAIGNS:          "/hr/analytics/campaigns",
    ANALYTICS_SECTIONS:           "/hr/analytics/sections",
    ANALYTICS_BEHAVIORAL:         "/hr/analytics/behavioral",
    ANALYTICS_COMPLETION_RATE:    "/hr/analytics/completion-rate",
    ANALYTICS_PASS_RATE:          "/hr/analytics/pass-rate",
    ANALYTICS_FUNNEL:             "/hr/analytics/funnel",
    ANALYTICS_SCORE_DISTRIBUTION: "/hr/analytics/score-distribution",
    ANALYTICS_MONTHLY_TREND:      "/hr/analytics/monthly-trend",
    ANALYTICS_EXTENDED_METRICS:   "/hr/analytics/extended-metrics",
  },

  ADMIN: {
    PRACTICE_ASSESSMENTS:              "/admin/practice-assessments",
    PRACTICE_ASSESSMENT:    (id: string) => `/admin/practice-assessments/${id}`,
    PUBLISH_PRACTICE:       (id: string) => `/admin/practice-assessments/${id}/publish`,
    ARCHIVE_PRACTICE:       (id: string) => `/admin/practice-assessments/${id}/archive`,
    DUPLICATE_PRACTICE:     (id: string) => `/admin/practice-assessments/${id}/duplicate`,
    PRACTICE_SECTIONS:      (id: string) => `/admin/practice-assessments/${id}/sections`,
    PRACTICE_SECTION:       (id: string) => `/admin/practice-assessments/sections/${id}`,
    PRACTICE_QUESTIONS:     (id: string) => `/admin/practice-assessments/sections/${id}/questions`,

    PDF_UPLOAD:    "/admin/pdf-extraction/upload",
    PDF_STATUS:    (id: string) => `/admin/pdf-extraction/${id}`,
    PDF_QUESTIONS: (id: string) => `/admin/pdf-extraction/${id}/draft-questions`,
  },

  NOTIFICATIONS: {
    LIST:     "/notifications",
    READ:     (id: string) => `/notifications/${id}/read`,
    READ_ALL: "/notifications/read-all",
    DELETE:   (id: string) => `/notifications/${id}`,
  },
} as const;

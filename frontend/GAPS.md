# Backend gap resolution — STATUS

This file used to track backend gaps. The vast majority of them have now
been filled. This is the closed-out summary.

## ✅ Done (backend + frontend both wired)

| # | Gap | Resolution |
|---|---|---|
| 1 | Recent applicants feed for HR Dashboard | `GET /api/hr/recent-applicants?limit=5` + `RecentApplicantDto` (CompanyService) |
| 2 | TotalApplicants / QualifiedApplicants on CampaignListDto | Added to `CampaignListDto` record + computed in CampaignService.GetAsync and AutoMapper profile |
| 3 | Per-application timeline | `GET /api/candidate/applications/{id}/timeline` + `ApplicationTimelineEventDto` (ApplicationService.GetTimelineAsync) |
| 15 | CampaignDetailDto: linked assessment + applicant counts | Added `LinkedAssessmentId`, `LinkedAssessmentName`, `TotalApplicants`, `QualifiedApplicants`, `UnderReviewApplicants`, `RejectedApplicants` |
| 16 | Contact email + address on Company | Added `ContactEmail` + `Address` columns + DTO fields + UpdateCompanyProfileDto fields. Migration: `20260528120000_AddCompanyContactFields` |
| 17 | ApplicantDto enrichments | Renamed/extended to `(Id, CandidateId, CandidateName, Email, Status, AppliedAt, OverallScore, TechnicalScore, SoftSkillsScore, ExperienceYears, FinalRank)` — `ExperienceYears` derived from `CandidateExperience` rows |
| 18 | Applicant profile endpoint | `GET /api/hr/campaigns/{cid}/applicants/{aid}` returns `ApplicantProfileDto` with skills, experiences, educations, documents, section results, and behavioral stats |
| 20 | Compare candidates contract | Changed `GET ?candidateIds=...` → `POST /api/hr/campaigns/{id}/compare-candidates` with body `{ candidateIds: Guid[] }` (new `CompareCandidatesRequestDto`) |
| 21 | Per-attempt behavioral flag detail | New aggregated DTO `BehavioralFlagSummaryDto` + `BehavioralFlagItemDto`. `GET /api/hr/campaigns/{id}/behavioral-flags` now returns one row per attempt with rolled-up flags, integrity score, and behavioral counters. Old per-flag shape moved to `/behavioral-flags/raw`. Added `POST /api/hr/behavioral-flags/{id}/resolve` that resolves all flags on an attempt (or a single flag if the id matches one). |
| 24 | Time to Hire on HR overview | Added `AverageTimeToHireDays` to `HROverviewDto` + computed in HRAnalyticsService.GetOverviewAsync from `ApplicationStatusHistory` rows that transition into `Hired` |
| 28 | Apply response shape | `JobApplicationDto.AttemptId` / `AssessmentId` already populated by ApplicationService — frontend now routes straight into the assessment when present |
| 28a | Cover-letter + cvDocumentId on apply | `ApplyToCampaignDto` already accepts `CVDocumentId` + `CoverLetterText`; frontend updated to send `coverLetterText` (matching field name) |
| 31 | Behavior event payload | Frontend now sends `eventType` (enum value), `questionId`, `metadataJson` (stringified), `occurredAt`, `severity` — matches `BehaviorEventDto` exactly |
| 37 | Experiences + Educations on candidate profile | Added `Experiences[]` + `Educations[]` to `CandidateProfileDto` (mapped from existing `CandidateExperience` / `CandidateEducation` entities). New helper DTOs `CandidateExperienceDto`, `CandidateEducationDto`, plus `AddCandidate{Experience,Education}Dto` for future CRUD |

## ✅ Already in the backend (no work needed, just verified)

| # | Gap | Notes |
|---|---|---|
| 4 | Progress history | `GET /api/candidate/progress-history` returns `ProgressSnapshotDto[]` |
| 5 | Recommended jobs | `GET /api/jobs/recommended` exists |
| 6 | Per-campaign behavioral flags | `GET /api/hr/campaigns/{id}/behavioral-flags` exists (now aggregated, see #21) |
| 7 | Anti-cheat config | `GET/PUT /api/hr/anti-cheat/config` exists with full DTO |
| 8 | Notification CRUD | `GET /notifications`, PATCH read, POST read-all, DELETE all exist |
| 9 | HR Analytics (overview/campaigns/sections/behavioral/completion-rate/pass-rate) | All 6 endpoints exist; Time-to-Hire added (see #24) |
| 10 | Ranked shortlist + compare-candidates + generate-ranking | All exist (compare changed to POST, see #20) |
| 11 | Skill gap analysis | `GET /api/candidate/skill-gap-analysis` exists, returns `SkillGapDto[]` |
| 12 | Practice mode list + history | `GET /api/candidate/practice/assessments`, `POST /api/candidate/practice/:id/start`, `GET /api/candidate/practice/history` all exist |
| 13 | Google OAuth | `POST /api/auth/google` exists |
| 19 | Ranked shortlist fields | `RankingResultDto` has overall/technical/softSkills scores; `strengths` not in scope |
| 23 | Notifications DTO shape | `NotificationDto` matches frontend (id, title, message, type, isRead, createdAt) |
| 25 | Behavioral analytics rollup | `GET /api/hr/analytics/behavioral` returns `BehavioralAnalyticsDto` |
| 26 | Section analytics shape | `GET /api/hr/analytics/sections` returns `SectionAnalyticsDto[]` |
| 29 | Practice attempt start response | `POST /api/candidate/practice/:id/start` returns `AttemptStateDto` (has attemptId) |
| 32 | AssessmentResult shape | `AssessmentResultDto` already has full sectionResults + integrity + recommendation fields |
| 33 | SkillGap + Recommendation shapes | Match the documented contract |
| 34 | ProgressSnapshot shape | Matches |
| 35 | Candidate settings DTO | `CandidateSettingDto` matches |
| 36 | Change password endpoint | `POST /api/auth/change-password` exists |

## ⏸ Intentionally deferred / out of scope

| # | Gap | Why |
|---|---|---|
| 14 | Email verification flow | Not in the prototype design — confirmed out of scope |

## ✅ Resolved in the follow-up pass

| # | Gap | Resolution |
|---|---|---|
| 22 | Extra anti-cheat fields (copy-paste, screen recording, IP tracking, suspicious typing, device lock) | **Removed** the 5 UI-only toggles from `AntiCheatConfig.tsx`. The page now shows only the fields the backend actually persists (randomize questions/answers, camera monitoring + max violations, tab-switch + max, focus-loss + max, timer enforcement, track-time-per-question, track-answer-changes). Status-banner thresholds rescaled to the 8 real rules. |
| 27 | Multi-step Assessment Builder wizard | **Wired.** `AssessmentBuilderImproved.tsx` now: (a) loads an existing assessment in edit mode; (b) "Save Draft" / "Publish" actually persist via POST/PUT `/hr/assessments` → POST `/hr/assessments/{id}/sections` → POST `/hr/assessment-sections/{id}/questions` (→ optional publish); (c) the per-section "Import from PDF" and "Import full exam" buttons call the real extraction pipeline (`POST /hr/pdf-extraction/upload` → poll `GET /hr/pdf-extraction/{job}` → `GET .../draft-questions`) instead of `setTimeout` mocks; (d) the New Question modal now captures answer options (single- or multi-correct) so MCQ questions are valid. Local↔backend enum mapping added for section type, question type, difficulty, category. |
| 30 | TakeAssessment route-param ambiguity | **Closed per product owner:** the real-assessment and practice flows intentionally share `/candidate/assessment/:id`; the backend already has the checks/validation to tell them apart, and only real attempts get behavioral analytics + anti-cheat enforcement (practice does not need them). No change required. |

## 📐 Migration to apply

After pulling these changes, run:

```
dotnet ef database update --project SmartHire.Infrastricture --startup-project SmartHire.API
```

This applies migration `20260528120000_AddCompanyContactFields` which adds
`ContactEmail` (`nvarchar(254)`) and `Address` (`nvarchar(500)`) to the
`Companies` table.

## 🔁 Endpoints added or changed

| Method | Path | Notes |
|---|---|---|
| GET  | `/api/hr/recent-applicants?limit=N` | NEW |
| GET  | `/api/hr/campaigns/{cid}/applicants/{aid}` | NEW — rich applicant profile |
| POST | `/api/hr/campaigns/{id}/compare-candidates` | CHANGED — was `GET ?candidateIds=...` |
| GET  | `/api/hr/campaigns/{id}/behavioral-flags` | CHANGED response shape (aggregated per attempt) |
| GET  | `/api/hr/campaigns/{id}/behavioral-flags/raw` | NEW — keeps old per-flag shape |
| POST | `/api/hr/behavioral-flags/{id}/resolve` | NEW — resolves either one flag or all flags for an attempt |
| GET  | `/api/candidate/applications/{id}/timeline` | NEW |

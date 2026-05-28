# Backend Endpoint Gaps for Prototype UI

Tracking endpoints the prototype design needs but the backend doesn't currently expose, plus
DTO shape mismatches. Add or extend these to fully wire the prototype.

## High priority

### 1. Recent applications feed for HR Dashboard
**Used by:** `HRDashboard.tsx` → "Recent Applications" panel
**Needed:** `GET /hr/recent-applicants?limit=5`
**Response shape:**
```ts
interface RecentApplicantDto {
  id: string;
  candidateName: string;
  role: string;          // campaign title
  score: number;         // latest assessment score, 0 if not assessed
  status: "qualified" | "review" | "rejected";
  submittedAt: string;   // ISO timestamp
}
```
Currently shows an empty state with a note. Backend has `/hr/campaigns/{id}/applicants`
but no cross-campaign recent feed.

### 2. Per-campaign applicant counts on `/hr/campaigns` list
**Used by:** `CampaignsList.tsx` → "Applicants" + "Qualified" table columns
**Needed:** Extend `CampaignListDto` to include:
```csharp
public int TotalApplicants { get; init; }
public int QualifiedApplicants { get; init; }
```
The frontend already reads `totalApplicants` / `qualifiedApplicants`. They render as 0
until backend populates them.

### 3. Per-application timeline
**Used by:** `MyApplications.tsx` (prototype shows a full event timeline per application)
**Needed:** `GET /candidate/applications/{id}/timeline`
**Response shape:**
```ts
interface ApplicationTimelineEventDto {
  title: string;            // "Application Submitted" / "Assessment Scheduled"
  description: string;
  timestamp: string;
  type: "info" | "success" | "warning" | "error";
}
```
Without it the page renders only the current status badge, not the timeline that the
prototype shows.

### 4. Progress history for charts
**Used by:** `CandidateDashboard.tsx` → "Your Progress" line chart,
`ProgressHistory.tsx`
**Endpoint exists:** `GET /candidate/progress-history`
**Verify it returns:** `ProgressSnapshotDto[]` with `recordedAt`, `overallScore`,
`technicalScore`, `softSkillsScore`. If currently returns a paged wrapper, the frontend
already handles both shapes.

### 5. Recommended jobs always return paged array
**Used by:** `JobsList.tsx`, `CandidateDashboard.tsx`
**Endpoint exists:** `GET /jobs/recommended`
**Note:** Frontend tolerates both `Job[]` and `{ items: Job[] }` shapes. Just confirm the
endpoint returns recommended jobs for the logged-in candidate based on skills/profile.

## Medium priority (pages not yet wired this pass)

### 6. Behavioral Flags page
**Used by:** `BehavioralFlags.tsx`
**Endpoint exists:** `GET /hr/campaigns/{id}/behavioral-flags` and
`POST /hr/behavioral-flags/{id}/resolve`
**Note:** Prototype shows a global cross-campaign view. Either:
- Add `GET /hr/behavioral-flags` (all flags for company) **or**
- Frontend should require selecting a campaign first.
Will pick one in the next pass.

### 7. Anti-cheat config
**Used by:** `AntiCheatConfig.tsx`
**Endpoint exists:** `GET/PUT /hr/anti-cheat/config`
**Note:** Prototype has a richer per-event-type toggle UI. May need extra fields in
`AntiCheatConfigDto` (e.g. tab-switch threshold, face-detection sensitivity, etc.).

### 8. Notification center
**Used by:** `NotificationCenter.tsx`, `CandidateNotifications.tsx`
**Endpoint exists:** `GET /notifications`
**Frontend reads:** Both flat `Notification[]` and `{ items: Notification[] }`. Confirm
the DTO has `{ id, title, message, type, isRead, createdAt, link? }`.

### 9. HR Analytics dashboard
**Used by:** `HRAnalytics.tsx` (530 lines, many charts)
**Endpoints exist:**
- `GET /hr/analytics/overview` (totals)
- `GET /hr/analytics/campaigns`
- `GET /hr/analytics/sections`
- `GET /hr/analytics/behavioral`
- `GET /hr/analytics/completion-rate`
- `GET /hr/analytics/pass-rate`
**Note:** Prototype has additional charts (time-to-hire, source funnel, score distribution
histogram, geographic heat-map, diversity metrics). Will inventory exact gaps when wiring
this page.

### 10. Ranked shortlist + candidate comparison
**Used by:** `RankedShortlist.tsx`, `CandidateComparison.tsx`
**Endpoints exist:** `GET /hr/campaigns/{id}/ranked-shortlist`,
`POST /hr/campaigns/{id}/compare-candidates`
**Note:** Confirm compare endpoint accepts `{ candidateIds: string[] }` and returns
per-candidate scores grouped by section/skill.

### 11. Skill gap analysis + recommendations
**Used by:** `SkillGapAnalysis.tsx`, `Recommendations.tsx`
**Endpoints exist:** `GET /candidate/skill-gap-analysis`,
`GET /candidate/recommendations`
**Verify response shapes match** `SkillGap` and `Recommendation` types in `types/index.ts`.

### 12. Practice mode list + history
**Used by:** `PracticeMode.tsx`
**Endpoints exist:** `GET /candidate/practice/assessments`,
`POST /candidate/practice/{id}/start`, `GET /candidate/practice/history`
**Note:** Prototype shows a leaderboard / streak — neither is in the backend. Optional,
not critical.

## Auth gaps (lower priority)

### 13. Google OAuth on the prototype's Login page
**Used by:** `Login.tsx` / `CandidateSignup.tsx` / `CompanySignup.tsx`
**Endpoint exists:** `POST /auth/google` (`authApi.googleLogin(idToken)`)
**Note:** Prototype's "Continue with Google" button is currently a no-op (just styling).
To wire: drop `@react-oauth/google`'s `GoogleLogin` button in, call `authApi.googleLogin`
on success, then `login(response)`.

### 14. Email verification flow
The prototype doesn't include a verify-email step. Backend may or may not require it after
register. If it does, the register response should still log the user in and a banner
should appear once we add it.

---

## DTO mismatches to watch
- Many list endpoints return either a flat array or `{ items, totalCount }`. Frontend
  handles both via the `PagedOrArray<T>` helper, but standardizing one shape would be
  cleaner.
- `Job.postedAt` is sometimes `createdAt` — frontend falls back. Confirm which the
  backend actually returns on `/jobs` list.
- `CandidateApplication.attemptId` / `assessmentId` are needed on the
  `/candidate/applications` response so MyApplications can link to "Start Assessment" /
  "View Results". Confirm these are included.

---

## Pass-2 findings (HR pages)

### 15. Campaign details: assessment link summary
**Used by:** `CampaignDetails.tsx`
**Needed:** Extend `CampaignDetailDto` with:
```csharp
public Guid?  LinkedAssessmentId   { get; init; }
public string? LinkedAssessmentName { get; init; }
public int   TotalApplicants      { get; init; }
public int   QualifiedApplicants  { get; init; }
public int   UnderReviewApplicants { get; init; }
public int   RejectedApplicants   { get; init; }
```
Currently CampaignDetails computes from `/hr/campaigns/{id}/applicants` as fallback.

### 16. Campaign details: contact email + address fields
**Used by:** `CompanyProfile.tsx` (Contact section)
**Needed:** Add `Email` and `Address` to `CompanyDto` and accept them in
`PUT /hr/company`. Currently those inputs are unbound and reset on refresh.

### 17. Applicants pipeline DTO
**Used by:** `ApplicantsPipeline.tsx`
**Endpoint exists:** `GET /hr/campaigns/{id}/applicants`
**Verify it returns:** `{ id, candidateId, candidateName, email, appliedAt, status,
overallScore, technicalScore, softSkillsScore, experienceYears }` per applicant. The
prototype shows technical / soft-skills score columns and an experience column.

### 18. Applicant profile DTO
**Used by:** `ApplicantProfile.tsx`
**Endpoint exists:** `GET /hr/campaigns/{cid}/applicants/{aid}`
**Needed shape:**
```ts
{
  id, candidateId, candidateName, email, phone?, location?, appliedAt, status,
  overallScore, technicalScore, softSkillsScore, professionalSummary?,
  skills: { id, skillName, level? }[],
  experiences: { title, company, period }[],
  educations: { degree, institution, period }[],
  documents: { id, originalFileName, downloadUrl }[],
  sectionResults: { sectionName, score, maxScore, percentage }[],
  behavioralStats: {
    timeSpentMinutes, answerChanges, tabSwitches, focusLosses,
    integrityStatus: "Clean" | "Suspicious" | "Critical"
  }
}
```
Experience/education arrays don't exist on `CandidateProfileDto` today — they'd be
new additions.

### 19. Ranked shortlist enrichments
**Used by:** `RankedShortlist.tsx`
**Endpoint exists:** `GET /hr/campaigns/{id}/ranked-shortlist`
**Needed on each row:**
```ts
{ rank, id, candidateName, email, overallScore, technicalScore, softSkillsScore,
  experienceYears?, strengths?: string[] }
```
`strengths` is a list of top section names — if backend can't compute, frontend falls
back to no chips.

### 20. Compare candidates endpoint contract
**Used by:** `CandidateComparison.tsx`
**Endpoint exists:** `POST /hr/campaigns/{id}/compare-candidates`
**Request body:** `{ candidateIds: string[] }`
**Needed response shape (array, one entry per candidate):**
```ts
{
  id, candidateName, experienceYears, overallScore, technicalScore, softSkillsScore,
  sectionScores: { sectionName, percentage }[],
  tabSwitches?, answerChanges?, timeSpentMinutes?
}
```

### 21. Per-campaign behavioral flag DTO
**Used by:** `BehavioralFlags.tsx`
**Endpoint exists:** `GET /hr/campaigns/{id}/behavioral-flags`
**Needed shape:**
```ts
{
  id, candidateId, candidateName, campaignTitle?, appliedAt?, overallScore?,
  integrityScore?, timeSpentMinutes?, tabSwitches?, focusLosses?, answerChanges?,
  resolved?: boolean,
  flags: { type, severity: "high"|"medium"|"low", value: number|string, threshold? }[]
}
```
Also: a global `GET /hr/behavioral-flags` (cross-campaign) would let the prototype's
top-level Behavioral Flags page drop its campaign selector.

### 22. Anti-cheat config — extra rules in prototype
**Used by:** `AntiCheatConfig.tsx`
The prototype has UI for copy-paste detection, screen recording, IP tracking,
suspicious-typing detection, and device-lock (single-device enforcement). These don't
exist on `AntiCheatConfigDto`. Either:
- Add them as additional bool/number fields **or**
- Drop those toggles from the UI.
Right now they're client-only toggles and won't persist.

### 23. Notifications DTO
**Used by:** `NotificationCenter.tsx`
**Endpoint exists:** `GET /notifications` + PATCH read / POST read-all / DELETE
**Verify response shape:**
```ts
{ id, title, message, type?, category?, isRead, createdAt, link? }
```
Frontend reads either `type` or `category` for the filter — prefer `category`
("Application" | "Assessment" | "Campaign" | "System") since `type` is overloaded.

### 24. Time-to-Hire metric
**Used by:** `HRAnalytics.tsx` (KPI card)
**Needed:** Add to `/hr/analytics/overview` response:
```csharp
public double AverageTimeToHireDays { get; init; }
public double AverageTimeToFirstResponseDays { get; init; }
```
Currently shows "—" with "(see GAPS.md)" hint.

### 25. Behavioral analytics rollup
**Used by:** `HRAnalytics.tsx` (Integrity Flags KPI + Quality radar)
**Endpoint exists:** `GET /hr/analytics/behavioral`
**Needed shape:** `{ totalFlaggedCandidates, averageIntegrityScore, totalFlags }`
If shape differs the KPI shows "—".

### 26. Section analytics shape
**Used by:** `HRAnalytics.tsx` → Section Performance tab
**Endpoint exists:** `GET /hr/analytics/sections`
**Needed shape:** `{ sectionName, averageScore, passRate, attemptCount? }[]`

### 27. Assessment builder (multi-step) — deferred
**Used by:** `AssessmentBuilderImproved.tsx` (5-step wizard with question CRUD)
Backend already exposes section + question CRUD endpoints under
`/hr/assessments`, `/hr/assessments/{id}/sections`,
`/hr/assessment-sections/{id}/questions`. Wiring the wizard is its own pass — for now
the existing AssessmentsList page lets you create/edit/duplicate/archive at the
assessment level, but per-section / per-question editing in the wizard still uses
mock data.

---

## Pass-3 findings (Candidate pages)

### 28. Job application response shape
**Used by:** `ApplicationFlow.tsx`
**Endpoint exists:** `POST /jobs/:id/apply`
**Needed response:** `{ id, campaignId, assessmentId?, attemptId?, status }` so the
"Application Submitted!" screen can jump straight into the assessment if the role
requires one.

### 28a. Cover-letter + CV-document fields on apply
**Used by:** `ApplicationFlow.tsx`
**Request body the frontend sends:**
```ts
{ cvDocumentId: string; coverLetter?: string }
```
Confirm the backend accepts these on `POST /jobs/:id/apply`. If `cvDocumentId` isn't
recognised, the frontend can fall back to the default candidate document.

### 29. Practice attempt start response
**Used by:** `PracticeMode.tsx`
**Endpoint exists:** `POST /candidate/practice/:id/start`
**Needed response:** `{ attemptId: string, ... }` (matches `AttemptStateDto`). The
frontend then navigates to `/candidate/assessment/:attemptId`. If the route currently
takes an **assessmentId** not an attemptId, then `TakeAssessment` needs to know
which one — see item 30.

### 30. TakeAssessment route param ambiguity
**Used by:** `TakeAssessment.tsx`
The prototype's `/candidate/assessment/:id` route is reached from two places:
- "Start Assessment" buttons (MyApplications, CandidateDashboard) — `:id` is
  `assessmentId`. Frontend calls `POST /candidate/assessments/:id/start`.
- "Start Practice" button (PracticeMode) — frontend pre-calls
  `POST /candidate/practice/:id/start` and navigates to
  `/candidate/assessment/:attemptId`.

The current implementation always calls `START_ASSESSMENT(id)` on mount. That's
correct for the application flow but **wrong for practice attempts**. Cleaner
options:
- Add a separate route like `/candidate/practice-attempt/:attemptId`, **or**
- Have the backend's `START_ASSESSMENT` endpoint accept both kinds of IDs and
  resume an existing attempt if one matches.

### 31. Behavior event payload
**Used by:** `TakeAssessment.tsx`
**Endpoint exists:** `POST /candidate/attempts/:id/behavior-events`
**Frontend sends:**
```ts
{ eventType: "TabSwitch" | "FocusLoss" | string;
  occurredAt: string;
  metadata?: { count?: number; ... } }
```
Confirm backend accepts this shape and a value-set for `eventType`.

### 32. Assessment result includes section breakdown
**Used by:** `AssessmentResults.tsx`
**Endpoint exists:** `GET /candidate/attempts/:id/result`
**Returns:** `AssessmentResultDto` with `sectionResults: { sectionName, score, maxScore, percentage }[]`.
Frontend renders the per-section breakdown and a radar chart. Confirm the
`recommendationStatus` and `integrityStatus` strings match what the backend emits
("Clean" / "Suspicious" / "Critical" for integrity).

### 33. Skill-gap and recommendations response shapes
**Used by:** `SkillGapAnalysis.tsx`, `Recommendations.tsx`
**Endpoints exist:** `GET /candidate/skill-gap-analysis`,
`GET /candidate/recommendations`
**Required shapes:**
```ts
SkillGap:        { id, skillName, currentScore, targetScore,
                   gapLevel: "Low"|"Medium"|"High", recommendationText }
Recommendation:  { id, skillName, recommendationText,
                   gapLevel, currentScore, targetScore, priority,
                   suggestedAssessmentId?, suggestedAssessmentName?,
                   suggestedDurationMinutes? }
```
Frontend tolerates `PagedOrArray<T>` wrappers.

### 34. Progress snapshots
**Used by:** `ProgressHistory.tsx`, `ReadinessScore.tsx`, `CandidateDashboard.tsx`
**Endpoint exists:** `GET /candidate/progress-history`
**Required shape:**
```ts
{ attemptId, overallScore, technicalScore, softSkillsScore, recordedAt }[]
```
Frontend uses this for time-series charts and stats.

### 35. Candidate settings DTO
**Used by:** `CandidateSettings.tsx`
**Endpoint exists:** `GET/PUT /candidate/settings`
**Confirm fields exist:** `emailNotificationsEnabled, jobAlertsEnabled,
assessmentRemindersEnabled, progressUpdatesEnabled, dailyDigestEnabled,
productUpdatesEnabled, marketingNotificationsEnabled, language, timeZone,
dateFormat, twoFactorEnabled`. Two-factor toggle is currently UI-only — backend
needs to actually enforce 2FA at login if the flag is set.

### 36. Change-password endpoint contract
**Used by:** `CandidateSettings.tsx`
**Endpoint exists:** `POST /auth/change-password`
**Request body:** `{ currentPassword, newPassword, confirmPassword }`

### 37. Candidate profile experiences / educations
**Used by:** `CandidateProfile.tsx` (and `ApplicantProfile.tsx`)
The prototype shows Work Experience and Education sections. `CandidateProfileDto`
doesn't currently have those arrays. The frontend hides those sections until
backend exposes:
```ts
experiences: { title: string; company: string; period: string }[]
educations:  { degree: string; institution: string; period: string }[]
```
plus PUT support to update them.

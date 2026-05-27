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

# SmartHire — Intelligent Hiring & Assessment Platform

SmartHire is a dual-platform employment and assessment system built as a graduation project. It combines job posting, candidate profiling, custom technical/soft-skills assessments, difficulty-adaptive assessment sequencing, behavioral analytics, anti-cheat protection, automatic candidate ranking, and AI-ready recommendation features — all in one cohesive backend.

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Prerequisites](#prerequisites)
6. [Setup & Run](#setup--run)
7. [Configuration](#configuration)
8. [Seeded Accounts](#seeded-accounts)
9. [API Documentation](#api-documentation)
10. [Postman Collection](#postman-collection)
11. [Key Features](#key-features)
12. [Entity Overview](#entity-overview)
13. [Business Rules](#business-rules)

---

## Overview

SmartHire serves two types of users:

**HR / Companies**
- Post job campaigns with required skills, salary, work mode, and deadlines
- Build multi-section assessments using a rich question builder
- Import questions from PDF documents
- Configure threshold rules for automatic candidate filtering
- View ranked shortlists, behavioral flags, and hiring analytics
- Anti-cheat monitoring with tab switch, focus loss, and camera violation tracking

**Candidates / Job Seekers**
- Browse and apply to published job campaigns
- Take real assessments with difficulty-adaptive question sequencing
- Practice with platform-provided practice assessments (no campaign required)
- Receive readiness scores, skill gap analysis, and personalized recommendations
- Track application status with in-app and email notifications

---

## Architecture

SmartHire follows **Onion Architecture** (Clean Architecture) with strict layer separation:

```
┌─────────────────────────────────────────┐
│              SmartHire.API              │  Controllers, Middleware, Auth, Swagger
├─────────────────────────────────────────┤
│          SmartHire.Application          │  Services, DTOs, Interfaces, Validators
├─────────────────────────────────────────┤
│          SmartHire.Infrastructure       │  EF Core, Identity, Email, JWT, Files
├─────────────────────────────────────────┤
│            SmartHire.Domain             │  Entities, Enums, Base classes
└─────────────────────────────────────────┘
```

**Dependency direction:** API → Application → Domain. Infrastructure implements Application interfaces. No layer references the one above it.

**Key patterns:**
- Repository + Unit of Work
- Service layer (no business logic in controllers)
- DTOs for all input/output (entities never leak to API)
- AutoMapper for entity → DTO mapping
- FluentValidation for request validation
- Global exception handling middleware
- Dependency Injection throughout

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | ASP.NET Core 8.0 Web API |
| ORM | Entity Framework Core 8 (Code First) |
| Database | SQL Server |
| Authentication | ASP.NET Core Identity + JWT Bearer |
| OAuth | Google OAuth 2.0 (via Google.Apis.Auth) |
| Email | MailKit + MimeKit (SMTP / Gmail) |
| PDF Extraction | PdfPig 0.1.14 |
| Validation | FluentValidation 11 |
| Mapping | AutoMapper |
| API Docs | Swashbuckle / Swagger |
| Logging | Serilog (Console + File) |

---

## Project Structure

```
SmartHire/
├── SmartHire.API/
│   ├── Controllers/
│   │   ├── Admin/          # AdminPracticeAssessmentsController
│   │   ├── Candidate/      # Profile, Jobs, Attempts, Insights, Applications
│   │   ├── Company/        # HRCompanyController, HRSettingsController
│   │   └── HR/             # Campaigns, Assessments, Ranking, Analytics, AntiCheat
│   ├── Authorization/      # CurrentUser (ICurrentUser implementation)
│   ├── Middleware/         # ExceptionHandlingMiddleware
│   └── Program.cs
│
├── SmartHire.Application/
│   ├── Abstractions/
│   │   ├── IServices/      # All service interfaces
│   │   ├── ICurrentUser.cs
│   │   ├── IUnitOfWork.cs
│   │   └── Repositories/
│   ├── Dtos/               # One DTO per file, grouped by domain
│   ├── Mapping/            # AutoMapper MappingProfile
│   ├── Services/           # Service implementations
│   ├── Validation/         # FluentValidation validators
│   └── DependencyInjection.cs
│
├── SmartHire.Domain/
│   ├── Entities/           # EF Core entities grouped by domain
│   ├── Enums/              # All enums in one file (AllEnums.cs)
│   └── Common/             # BaseEntity
│
└── SmartHire.Infrastricture/
    ├── Auth/               # JwtTokenService, GoogleAuthService
    ├── Email/              # SmtpEmailService (MailKit)
    ├── Files/              # LocalFileStorageService
    ├── Identity/           # IdentitySeeder
    ├── Migrations/         # EF Core migrations
    ├── PdfExtraction/      # SimplePdfExtractionService
    ├── Presistence/        # DbContext, UnitOfWork, Configurations, Repositories
    └── DependencyInjection.cs
```

---

## Prerequisites

Before running SmartHire, make sure you have:

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8)
- [SQL Server](https://www.microsoft.com/en-us/sql-server/sql-server-downloads) (Express edition is fine)
- [Postman](https://www.postman.com/downloads/) (for API testing)
- A Gmail account with [App Password](https://support.google.com/accounts/answer/185833) enabled (for email features)
- A [Google Cloud Console](https://console.cloud.google.com) project with OAuth 2.0 credentials (for Google login)

---

## Setup & Run

### 1. Clone the repository

```bash
git clone https://github.com/your-username/SmartHire.git
cd SmartHire
```

### 2. Configure `appsettings.json`

Open `SmartHire.API/appsettings.json` and fill in your values:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=SmartHireDb;Trusted_Connection=True;TrustServerCertificate=True"
  },
  "Jwt": {
    "SecretKey": "your-strong-secret-key-minimum-32-chars",
    "Issuer": "SmartHireAPI",
    "Audience": "SmartHireClient",
    "AccessTokenExpiryMinutes": 60,
    "RefreshTokenExpiryDays": 7
  },
  "Admin": {
    "Email": "admin@smarthire.com",
    "Password": "your-admin-password"
  },
  "Platform": {
    "CompanyId": "00000000-0000-0000-0000-000000000001",
    "CompanyName": "SmartHire Platform",
    "Industry": "Platform",
    "CompanySize": "N/A",
    "Description": "Platform-managed practice content for candidates."
  },
  "Email": {
    "Host": "smtp.gmail.com",
    "Port": 587,
    "Username": "your@gmail.com",
    "Password": "your-gmail-app-password",
    "FromAddress": "your@gmail.com",
    "FromName": "SmartHire"
  },
  "Frontend": {
    "BaseUrl": "http://localhost:3000"
  },
  "Google": {
    "ClientId": "your-google-oauth-client-id.apps.googleusercontent.com"
  },
  "AllowedOrigins": [
    "http://localhost:3000"
  ]
}
```

> **Gmail App Password:** Go to Google Account → Security → 2-Step Verification → App Passwords → Create one for "Mail".

> **Google ClientId:** Go to [console.cloud.google.com](https://console.cloud.google.com) → APIs & Services → Credentials → Create OAuth 2.0 Client ID → Web Application. Add `http://localhost:3000` to Authorized JavaScript Origins.

### 3. Apply database migrations

```bash
cd SmartHire.API
dotnet ef database update
```

This creates the `SmartHireDb` database and applies all migrations.

### 4. Run the application

```bash
dotnet run --project SmartHire.API
```

Or open `SmartHire.sln` in Visual Studio and press **F5**.

The API starts at:
- `https://localhost:7174`
- `http://localhost:5213`

### 5. Open Swagger

Navigate to `https://localhost:7174/swagger` in your browser.

---

## Configuration

### Required configuration keys

| Key | Description |
|---|---|
| `ConnectionStrings:DefaultConnection` | SQL Server connection string |
| `Jwt:SecretKey` | Minimum 32 characters, used to sign JWT tokens |
| `Admin:Email` | Email for the seeded admin account |
| `Admin:Password` | Password for the seeded admin account |
| `Platform:CompanyId` | Fixed GUID for the platform company (do not change) |
| `Email:Username` | Gmail address for sending emails |
| `Email:Password` | Gmail App Password (not your regular password) |
| `Frontend:BaseUrl` | Frontend URL used in password reset email links |
| `Google:ClientId` | Google OAuth 2.0 Client ID |

### What happens on first startup

The application automatically seeds the following on startup (idempotent — safe to restart):

1. **Three roles:** `Admin`, `HR`, `Candidate`
2. **Admin user:** using `Admin:Email` and `Admin:Password` from config
3. **Platform Company:** with the fixed GUID `00000000-0000-0000-0000-000000000001`
4. **Admin HRProfile:** linking the Admin user to the Platform Company (enables Admin to create practice assessments using the same service layer as HR)

---

## Seeded Accounts

After first startup, the following account is ready to use:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@smarthire.com` | Configured in `appsettings.json` → `Admin:Password` |

Register your own HR and Candidate accounts via:
- `POST /api/auth/register/company` — creates HR + Company
- `POST /api/auth/register/candidate` — creates Candidate

Or use Google OAuth:
- `POST /api/auth/google` with `{ "idToken": "...", "role": "Candidate" or "HR" }`

---

## API Documentation

### Interactive Swagger UI

```
https://localhost:7174/swagger
```

All endpoints are grouped by controller and support **Try it out** directly in the browser. Click the **Authorize** button and enter your JWT token to test protected endpoints.

### Authentication

All protected endpoints require a Bearer JWT token:

```
Authorization: Bearer <your_access_token>
```

Tokens are obtained from:
- `POST /api/auth/login`
- `POST /api/auth/register/candidate`
- `POST /api/auth/register/company`
- `POST /api/auth/google`

Tokens expire after **60 minutes**. Use the refresh token to get a new one:

```
POST /api/auth/refresh-token
{ "refreshToken": "your_refresh_token" }
```

### JWT Claims

| Claim | Present for |
|---|---|
| `sub` | All users (UserId) |
| `email` | All users |
| `role` | All users (Admin / HR / Candidate) |
| `candidateProfileId` | Candidate role only |
| `companyId` | HR and Admin roles |
| `hrProfileId` | HR and Admin roles |

### Authorization Policies

| Policy | Allowed roles |
|---|---|
| `RequireCandidate` | Candidate |
| `RequireHR` | HR |
| `RequireAdmin` | Admin |
| `RequireHRorAdmin` | HR, Admin |

### Response Format

All responses follow a standard wrapper:

```json
{
  "success": true,
  "message": "string or null",
  "data": {},
  "errors": []
}
```

Paginated responses:

```json
{
  "items": [],
  "pageNumber": 1,
  "pageSize": 10,
  "totalCount": 100,
  "totalPages": 10
}
```

### HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 400 | Validation error |
| 401 | Not authenticated |
| 403 | Not authorized |
| 404 | Resource not found |
| 409 | Conflict (duplicate, wrong state) |
| 500 | Internal server error |

---

## Postman Collection

A complete Postman collection is included in the repository root:

```
SmartHire_Collection.json
```

**110 requests across 18 folders** covering every endpoint with pre-written test scripts and automatic variable extraction.

### Import instructions

1. Open Postman → **Import** → select `SmartHire_Collection.json`
2. Set the `baseUrl` variable to `https://localhost:7174`
3. Run folders **in order** — each folder depends on variables set by the previous one

### Collection folders

| # | Folder | Requests |
|---|---|---|
| 01 | Auth | 13 |
| 02 | Candidate Profile | 8 |
| 03 | HR Company | 5 |
| 04 | HR Campaigns | 8 |
| 05 | HR Assessments | 8 |
| 06 | Campaign Assessment Link | 3 |
| 07 | Threshold Rules | 3 |
| 08 | Anti-Cheat Config | 3 |
| 09 | Jobs (Candidate) | 6 |
| 10 | Assessment Attempt (Real) | 8 |
| 11 | Ranking | 6 |
| 12 | Behavioral Flags | 3 |
| 13 | Admin — Practice Assessments | 6 |
| 14 | Practice Mode (Candidate) | 8 |
| 15 | Candidate Insights | 4 |
| 16 | Notifications | 6 |
| 17 | HR Analytics | 7 |
| 18 | Security & Authorization | 5 |

---

## Key Features

### Authentication & Security
- ASP.NET Core Identity with password hashing
- JWT access tokens + refresh token rotation
- Google OAuth 2.0 login and registration — existing users log in automatically, new users register by providing a role
- Role-based authorization (Admin / HR / Candidate)
- Rate limiting on login (5 req/min) and file upload (10 req/min)
- Real email delivery via Gmail SMTP (MailKit)
  - Welcome email on registration
  - Clickable password reset link (token encoded in URL for frontend pre-fill)
  - Application status change notifications

### HR Features
- Campaign management with rich job details, required skills, and deadlines
- Multi-section assessment builder with question bank
- Question types: Single Choice, Multiple Choice, Open-Ended, Scenario, Coding
- PDF import — upload a document, extract question drafts, select and convert to questions
- Threshold rules — minimum scores per section, max behavioral violations, auto-qualify/reject
- Anti-cheat configuration — tab switch detection, focus loss, randomize questions/answers
- Candidate ranking with weighted formula:
  ```
  FinalScore = Overall×0.50 + Technical×0.25 + SoftSkills×0.15 + SkillMatch×0.10 - BehavioralPenalty
  ```
- Behavioral flag management with severity levels (Low / Medium / High)
- HR analytics dashboard — pass rate, completion rate, average scores, section performance, behavioral flag rate
- Per-campaign analytics endpoint for detailed campaign-level reporting

### Candidate Features
- Job browsing with filters (location, work mode, employment type, keyword)
- Skill-based job recommendations (overlap between candidate skills and campaign required skills)
- Application tracking with full status history
- Real-time assessment taking with server-enforced timer
- **Difficulty-adaptive assessment sequencing** — see dedicated section below
- Behavior event reporting (tab switch, focus loss) during assessments
- Practice assessments (platform-owned, no application required)
- Readiness score calculated from recent attempt history:
  ```
  Readiness = TechnicalAvg×0.45 + SoftSkillsAvg×0.35 + Consistency×0.10 + Completion×0.10
  ```
- Skill gap analysis — section scores compared against HR-configured or default targets
- Prioritized recommendations with suggested practice assessment links
- Progress history (last 20 attempts as snapshots)
- In-app notification center with unread count

### Adaptive Assessment Sequencing
SmartHire implements server-side difficulty-adaptive question sequencing integrated into the full hiring pipeline:

- Questions are tagged with difficulty levels: `Easy`, `Medium`, `Hard`
- The server dynamically selects the next question based on candidate performance:
  - **Correct answer** → next question escalates to `Hard`
  - **Incorrect answer** → next question drops to `Easy`
  - **Difficulty pool exhausted** → falls back to `Medium`, then any remaining question
- Each question is served one at a time via a dedicated endpoint:
  ```
  GET /api/candidate/attempts/{attemptId}/next-question
  ```
- Returns `null` when all questions have been answered — signals the frontend to submit
- Works alongside classic mode — `StartAsync` still returns all questions for frontends that display them all at once; adaptive mode is activated by the frontend calling `next-question` instead
- `CurrentQuestionIndex` on the attempt is updated after each call, tracking the adaptive path
- Adaptive results feed directly into the scoring pipeline, readiness score, skill gap analysis, and HR candidate ranking — adaptivity is not just an exam experience feature, it is connected to the entire assessment ecosystem

### Platform (Admin)
- Admin account seeded automatically on startup
- Admin manages practice assessment content via the full assessment builder (same endpoints as HR, scoped to Platform Company)
- Practice assessments are owned by the Platform Company — isolated from HR companies
- Candidates can practice without applying to any campaign
- Practice results feed readiness score, skill gap analysis, and recommendations
- Admin frontend UI is intentionally deferred — admin operations are performed via Swagger or Postman

### Data Integrity
- All HR queries filtered by `CompanyId` — companies cannot see each other's data
- All candidate queries filtered by `CandidateProfileId`
- Attempt mode guards — real attempts cannot be submitted via practice endpoint and vice versa
- Platform guard — candidates cannot start HR company assessments via the practice endpoint
- Soft delete on campaigns, assessments, questions, and documents
- Audit fields (`CreatedAt`, `UpdatedAt`, `CreatedBy`, `UpdatedBy`) on all entities
- Transactions in scoring pipeline — score + threshold + ranking + notification in one atomic transaction

---

## Entity Overview

```
Identity:         ApplicationUser, RefreshToken
Candidate:        CandidateProfile, CandidateSkill, CandidateDocument,
                  CandidateReadinessScore, CandidateSkillGap,
                  CandidateProgressSnapshot, CandidateSetting
Company/HR:       Company, HRProfile, CompanySetting
Hiring:           HiringCampaign, CampaignSkill, CampaignAssessment,
                  JobApplication, ApplicationStatusHistory
Assessment:       Assessment, AssessmentSection, Question, QuestionOption,
                  AssessmentQuestion, AssessmentAttempt, AssessmentAnswer,
                  AssessmentResult, AssessmentSectionResult
Behavioral:       AssessmentBehaviorEvent, BehavioralFlag, AntiCheatConfig
Filtering:        ThresholdRuleSet, ThresholdRule, CandidateRankingResult
Files:            StoredFile, PdfExtractionJob, ExtractedQuestionDraft
Notifications:    Notification
```

---

## Business Rules

### Applications
- One application per candidate per campaign
- Cannot apply after the deadline
- Cannot apply to a closed or archived campaign
- If campaign requires CV — CV selection is mandatory
- If campaign requires cover letter — cover letter is mandatory

### Assessments
- Published assessments cannot be edited or deleted
- Assessment must have at least one section with at least one question to publish
- Section weights must sum to 100%
- Attempts allowed per candidate per campaign is configurable

### Adaptive Testing
- Session is created via the standard `StartAsync` endpoint — no change to existing flow
- Frontend activates adaptive mode by calling `GET /next-question` after each answer instead of using the pre-loaded question list
- Server tracks all answered question IDs per attempt to avoid repetition
- Difficulty routing: correct → Hard, incorrect → Easy, fallback → Medium → any remaining
- `CurrentQuestionIndex` is updated on every `next-question` call to track progress
- Returns `null` when no unanswered questions remain — frontend should trigger submit
- Classic and adaptive modes share the same attempt, scoring, and submission flow
- Auto-submit is enforced server-side if `ExpiresAt` is exceeded regardless of mode

### Scoring Pipeline (single transaction)
1. Load sections and answers
2. Score each answer (MCQ exact match, open-ended = 0 pending manual review)
3. Calculate section scores
4. Calculate weighted overall, technical, and soft skills scores
5. Persist `AssessmentResult`
6. Apply threshold rules (real attempts only)
7. Update `JobApplication` status (Qualified / Rejected / AssessmentCompleted)
8. Generate candidate ranking
9. Recalculate readiness score and skill gaps
10. Send in-app notification and email to candidate

### Practice Mode
- Practice assessments are owned by the SmartHire Platform (Admin-managed)
- No campaign, no application, no threshold rules applied to practice attempts
- Practice results contribute to readiness score and skill gap analysis
- Candidates cannot take HR company assessments via the practice endpoint (403 Forbidden)
- Real attempts cannot be submitted via the practice submit endpoint (403 Forbidden)

### Threshold Filtering
- If overall score < minimum → fail
- If technical score < minimum → fail
- If soft skills score < minimum → fail
- If tab switches > max allowed → behavioral warning or fail
- If focus losses > max allowed → behavioral warning or fail
- `AutoQualify = true` + passed → `JobApplication.Status = Qualified`
- `AutoReject = true` + failed → `JobApplication.Status = Rejected`
- Otherwise → `AssessmentCompleted` (manual HR review)

### Ranking Formula
```
FinalScore =
  OverallScore    × 0.50
  + TechnicalScore  × 0.25
  + SoftSkillsScore × 0.15
  + SkillMatchScore × 0.10
  - BehavioralPenalty
```
Candidates ranked descending by FinalScore within each campaign.

---

## Notes

- File uploads are stored in `SmartHire.API/wwwroot/uploads/`
- Uploaded file types: PDF, DOC, DOCX for CVs; PNG, JPG, WEBP for company logos
- Maximum file sizes: CVs 10 MB, logos 2 MB
- Enum values are serialized as strings globally (`"Draft"` not `0`) — frontend should send and receive string enum values
- The `SmartHire.Infrastricture` namespace has a typo (missing 'a') — this matches the existing project folder structure and does not affect functionality

// ─── Auth ─────────────────────────────────────────────────────
// Backend: AuthResponseDto(AccessToken, RefreshToken, ExpiresAt, Role, UserId, FullName, Email)
// The AuthContext stores a user object parsed from the response, not the raw DTO.

export type UserRole = "Admin" | "HR" | "Candidate";

export interface AuthUser {
  id: string;          // maps from UserId (Guid → string)
  fullName: string;    // maps from FullName
  email: string;       // maps from Email
  role: UserRole;      // maps from Role
  candidateProfileId?: string;  // extracted from JWT claim
  companyId?: string;           // extracted from JWT claim
  hrProfileId?: string;         // extracted from JWT claim
}

export interface LoginRequest {
  email: string;
  password: string;
}

// Backend: AuthResponseDto - what the API returns (inside the data envelope)
export interface AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;   // DateTime → ISO string
  role: string;
  userId: string;      // Guid → string
  fullName: string;
  email: string;
}

// What AuthContext.login() receives — we map AuthResponseDto → LoginResponse
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface RegisterCandidateRequest {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  skillLevel?: string;
  skills?: string[];
  githubUrl?: string;
  portfolioUrl?: string;
}

export interface RegisterCompanyRequest {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  companyName: string;
  industry: string;
  companySize: string;
  website?: string;
  description?: string;
}

export interface ForgotPasswordRequest { email: string }
export interface ResetPasswordRequest {
  token: string;
  email: string;
  newPassword: string;
  confirmPassword: string;
}
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// ─── Candidate ────────────────────────────────────────────────
// Backend: CandidateProfileDto(Id, FirstName, LastName, Email, Phone?, Location?,
//          ProfessionalSummary?, SkillLevel?, GitHubUrl?, PortfolioUrl?, List<CandidateSkillDto> Skills)
export interface CandidateProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  location?: string;
  professionalSummary?: string;
  skillLevel?: string;
  gitHubUrl?: string;       // backend: GitHubUrl
  portfolioUrl?: string;
  skills: CandidateSkill[]; // backend: List<CandidateSkillDto>
  profileCompletionPercentage?: number; // computed on frontend if not returned
}

// Backend: CandidateSkillDto(Guid Id, string SkillName, string? Level)
export interface CandidateSkill {
  id: string;
  skillName: string;
  level?: string;
}

// Backend: CandidateDocumentDto(Guid Id, string OriginalFileName, DocumentType DocumentType,
//          bool IsDefault, DateTime UploadedAt, string DownloadUrl)
export interface CandidateDocument {
  id: string;
  originalFileName: string;  // backend field name
  documentType: string;       // "CV" | "CoverLetter" | etc
  isDefault: boolean;
  uploadedAt: string;
  downloadUrl: string;        // backend field name (not fileUrl)
}

// Backend: CandidateSettingDto(bool EmailNotificationsEnabled, bool JobAlertsEnabled,
//          bool AssessmentRemindersEnabled, bool ProgressUpdatesEnabled, bool DailyDigestEnabled,
//          bool ProductUpdatesEnabled, bool MarketingNotificationsEnabled,
//          string Language, string TimeZone, string DateFormat, bool TwoFactorEnabled)
export interface CandidateSettings {
  emailNotificationsEnabled: boolean;
  jobAlertsEnabled: boolean;
  assessmentRemindersEnabled: boolean;
  progressUpdatesEnabled: boolean;
  dailyDigestEnabled: boolean;
  productUpdatesEnabled: boolean;
  marketingNotificationsEnabled: boolean;
  language: string;
  timeZone: string;
  dateFormat: string;
  twoFactorEnabled: boolean;
}

// Backend: ReadinessScoreDto(OverallReadinessPercentage, TechnicalReadiness,
//          SoftSkillsReadiness, LastCalculatedAt, TargetRole?)
export interface ReadinessScore {
  overallReadinessPercentage: number;
  technicalReadiness: number;
  softSkillsReadiness: number;
  lastCalculatedAt: string;
  targetRole?: string;
  // These exist in the DB entity but may or may not be in the DTO class version:
  consistencyScore?: number;
  completionScore?: number;
}

// Backend: SkillGapDto(Guid Id, string SkillName, decimal CurrentScore, decimal TargetScore,
//          GapLevel GapLevel, string RecommendationText)
export interface SkillGap {
  id: string;
  skillName: string;
  currentScore: number;
  targetScore: number;
  gapLevel: "Low" | "Medium" | "High";
  recommendationText: string;
}

// Backend: RecommendationDto(Guid Id, string SkillName, string RecommendationText,
//          GapLevel GapLevel, decimal CurrentScore, decimal TargetScore, int Priority,
//          Guid? SuggestedAssessmentId, string? SuggestedAssessmentName, int? SuggestedDurationMinutes)
export interface Recommendation {
  id: string;
  skillName: string;
  recommendationText: string;
  gapLevel: "Low" | "Medium" | "High";
  currentScore: number;
  targetScore: number;
  priority: number;
  suggestedAssessmentId?: string;
  suggestedAssessmentName?: string;
  suggestedDurationMinutes?: number;
}

// Backend: ProgressSectionBreakdownDto(string SectionName, SectionType SectionType,
//          decimal Percentage, decimal Score, decimal MaxScore, decimal WeightedContribution)
export interface ProgressSectionBreakdown {
  sectionName: string;
  sectionType: SectionType;
  percentage: number;          // the section's own score
  score: number;
  maxScore: number;
  weightedContribution: number; // how much this section adds to the overall score
}

// Backend: ProgressSnapshotDto(Guid AttemptId, decimal OverallScore,
//          decimal TechnicalScore, decimal SoftSkillsScore, DateTime RecordedAt,
//          string? AssessmentName, IReadOnlyList<ProgressSectionBreakdownDto> SectionBreakdown)
export interface ProgressSnapshot {
  attemptId: string;
  overallScore: number;
  technicalScore: number;
  softSkillsScore: number;
  recordedAt: string;
  assessmentName?: string;
  sectionBreakdown?: ProgressSectionBreakdown[];
}

// ─── Jobs ─────────────────────────────────────────────────────
// Backend WorkMode enum: Onsite=0, Hybrid=1, Remote=2
export type WorkMode = "Onsite" | "Remote" | "Hybrid";
export type EmploymentType = "FullTime" | "PartTime" | "Contract" | "Internship";
export type ApplicationStatus =
  | "Submitted" | "AssessmentPending" | "AssessmentCompleted"
  | "Qualified" | "Shortlisted" | "Rejected" | "Hired" | "Withdrawn";

// Backend CampaignSkillDto(Guid Id, string SkillName, bool IsRequired)
export interface CampaignSkillDto {
  id: string;
  skillName: string;
  isRequired: boolean;
}

// Backend: list endpoint returns CampaignListDto (Id, Title, CompanyName,
// EmploymentType, WorkMode, Location, SalaryMin, SalaryMax, Status,
// ApplicationDeadline, NumberOfPositions); detail endpoint returns
// CampaignDetailDto with all fields. Fields only on detail are optional here.
export interface Job {
  id: string;
  title: string;
  companyName: string;
  companyLogoUrl?: string;
  location: string;
  workMode: WorkMode;
  employmentType: EmploymentType;
  salaryMin?: number;
  salaryMax?: number;
  description?: string;
  responsibilities?: string;
  requiredSkills?: CampaignSkillDto[];
  preferredSkills?: CampaignSkillDto[];
  applicationDeadline: string;
  numberOfPositions?: number;
  requireAssessment?: boolean;
  requireCoverLetter?: boolean;
  status: "Published" | "Closed" | "Draft";
  postedAt?: string;
  createdAt?: string;
}

export interface CandidateApplication {
  id: string;
  campaignId: string;
  campaignTitle: string;
  companyName: string;
  status: ApplicationStatus;
  submittedAt: string;
  attemptId?: string;
  assessmentId?: string;
  // Status + expiry of the latest real attempt, used to choose Start vs Resume.
  latestAttemptStatus?: AttemptStatus;
  attemptExpiresAt?: string;
  // End of the active campaign assessment window; null when no assessment is linked.
  assessmentWindowEnd?: string;
}

// ─── Company ──────────────────────────────────────────────────
export interface Company {
  id: string;
  name: string;
  industry: string;
  companySize: string;
  website?: string;
  description?: string;
  logoUrl?: string;
  contactEmail?: string;
  address?: string;
}

// ─── Campaigns ────────────────────────────────────────────────
export type CampaignStatus = "Draft" | "Published" | "Closed" | "Archived";

export interface HiringCampaign {
  id: string;
  title: string;
  department?: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  description: string;
  responsibilities?: string;        // backend: string? (single string, not array)
  benefits?: string;
  requiredExperienceYears?: number;
  educationLevel?: string;
  requiredSkills: CampaignSkillDto[];
  preferredSkills: CampaignSkillDto[];
  applicationDeadline: string;
  numberOfPositions: number;
  status: CampaignStatus;
  requireAssessment: boolean;
  enableAutomaticFiltering: boolean;
  requireCoverLetter: boolean;
  enableBehavioralMonitoring: boolean;
  createdAt: string;
  updatedAt?: string;
}

// ─── Assessments ──────────────────────────────────────────────
// Backend: AssessmentDto(Guid Id, string Name, string? Description,
//          int DurationMinutes, AssessmentDifficulty Difficulty, AssessmentStatus Status,
//          bool IsReusable, DateTime CreatedAt, List<AssessmentSectionDto> Sections)
export type AssessmentStatus = "Draft" | "Published" | "Archived";
export type AssessmentDifficulty = "Easy" | "Medium" | "Hard" | "Mixed";
// Backend SectionType enum: Technical, SoftSkills, Behavioral, General, Coding
export type SectionType = "Technical" | "SoftSkills" | "Behavioral" | "General" | "Coding";
// Backend QuestionType enum: SingleChoice, MultipleChoice, OpenEnded, Scenario, Coding
export type QuestionType = "SingleChoice" | "MultipleChoice" | "OpenEnded" | "Scenario" | "Coding";

export interface Assessment {
  id: string;
  // Present when the assessment is surfaced as a startable *real* assessment
  // (available-assessments endpoint). Needed to launch the real attempt.
  campaignId?: string;
  // Resume support: set when the candidate has an in-progress (not expired)
  // attempt for this campaign+assessment, so the UI can show "Resume Assessment".
  existingAttemptId?: string;
  attemptStatus?: AttemptStatus;
  expiresAt?: string;
  secondsRemaining?: number;
  // When the campaign assessment window closes (from GetAvailableAsync).
  availableUntil?: string;
  name: string;
  description?: string;
  instructions?: string;
  durationMinutes: number;
  difficulty: AssessmentDifficulty;
  status: AssessmentStatus;
  isReusable: boolean;
  /** True when adaptive testing is enabled — frontend must call next-question one at a time. */
  isAdaptive?: boolean;
  createdAt: string;
  sections: AssessmentSection[];
}

// Backend: AssessmentSectionDto(Guid Id, string Name, SectionType Type,
//          decimal WeightPercentage, int? TimeLimitMinutes, AssessmentDifficulty Difficulty,
//          int OrderIndex, List<QuestionDto> Questions)
export interface AssessmentSection {
  id: string;
  name: string;
  type: SectionType;
  weightPercentage: number;   // backend field name (not weight or weightPercent)
  timeLimitMinutes?: number;
  difficulty: AssessmentDifficulty;
  orderIndex: number;         // backend field name (not order)
  questions: Question[];
}

// Backend: QuestionDto(Guid Id, string Text, QuestionType Type, QuestionCategory Category,
//          string? Topic, AssessmentDifficulty Difficulty, int ScorePoints,
//          string? CodeSnippet, string? ImageUrl, bool IsArchived, List<QuestionOptionDto> Options)
export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  category?: string;
  topic?: string;
  difficulty: AssessmentDifficulty;
  scorePoints: number;        // backend field name (not score)
  codeSnippet?: string;
  imageUrl?: string;
  isArchived?: boolean;
  options: QuestionOption[];
}

// Backend: QuestionOptionDto(Guid Id, string Text, bool IsCorrect, int OrderIndex)
export interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
  orderIndex: number;
}

// ─── Assessment Attempt ───────────────────────────────────────
// Backend: AttemptStateDto { AttemptId, Status, StartedAt, ExpiresAt,
//          SecondsRemaining, CurrentQuestionIndex, List<QuestionForAttemptDto> Questions }
export type AttemptStatus = "InProgress" | "Submitted" | "AutoSubmitted" | "Cancelled";

export interface AssessmentAttempt {
  attemptId: string;           // backend: AttemptId
  status: AttemptStatus;
  startedAt: string;
  expiresAt: string;
  secondsRemaining: number;    // backend: SecondsRemaining
  currentQuestionIndex: number;
  tabSwitchDetection: boolean;
  focusLossDetection: boolean;
  maxTabSwitches: number;
  maxFocusLosses: number;
  autoSubmitOnViolation: boolean;
  /** Server resolves order; these mirror the active anti-cheat config. */
  randomizeQuestions?: boolean;
  randomizeAnswers?: boolean;
  /** When true, frontend measures per-question time and sends it on save. */
  trackTimePerQuestion?: boolean;
  /** When true, frontend emits AnswerChanged events on answer edits. */
  trackAnswerChanges?: boolean;
  /** True only when HR anti-cheat config has CameraDetectionEnabled set. */
  cameraEnabled?: boolean;
  /** True when this is an adaptive attempt — call next-question instead of rendering questions[]. */
  isAdaptive: boolean;
  questions: AttemptQuestion[];
}

// Backend: QuestionForAttemptDto { QuestionId, Text, Type, CodeSnippet?, ImageUrl?,
//          OrderIndex, ScorePoints, Guid? SelectedOptionId, List<Guid>? SelectedOptionIds,
//          List<OptionForAttemptDto> Options }
export interface AttemptQuestion {
  questionId: string;          // backend: QuestionId (not id)
  text: string;
  type: QuestionType;
  codeSnippet?: string;
  imageUrl?: string;
  orderIndex: number;
  scorePoints: number;
  /** Prior SingleChoice selection, only set when resuming an in-progress attempt. */
  selectedOptionId?: string;
  /** Prior MultipleChoice selections, only set when resuming an in-progress attempt. */
  selectedOptionIds?: string[];
  /** Prior text answer for OpenEnded/Scenario/Coding, only set when resuming. */
  textAnswer?: string;
  options: AttemptOption[];    // no isCorrect — hidden from candidate
}

// Backend: OptionForAttemptDto { Id, Text, OrderIndex }
export interface AttemptOption {
  id: string;
  text: string;
  orderIndex: number;
}

// Backend: AssessmentResultDto(Guid AttemptId, decimal OverallScore,
//          decimal TechnicalScore, decimal SoftSkillsScore, decimal Percentage,
//          bool PassedThreshold, IntegrityStatus IntegrityStatus,
//          RecommendationStatus RecommendationStatus, List<SectionResultDto> SectionResults)
export interface ManualAnswerFeedback {
  questionText: string;
  questionType: string;
  textAnswer?: string;
  manualScore?: number;
  maxScore: number;
  manualFeedback?: string;
  isGraded: boolean;
}

export interface AssessmentResult {
  attemptId: string;
  overallScore: number;
  technicalScore: number;
  softSkillsScore: number;
  percentage: number;
  passedThreshold: boolean;
  integrityStatus: string;
  recommendationStatus: string;
  /** True when at least one answer still awaits HR manual grading. */
  hasPendingManualGrading: boolean;
  /** False until all manual answers are graded (or no manual questions existed). */
  isFinalized: boolean;
  sectionResults: SectionResult[];
  /** Per-answer feedback for manual-graded questions. Present when any manual questions exist. */
  manualFeedback?: ManualAnswerFeedback[];
}

// Backend: SectionResultDto(string SectionName, SectionType Type,
//          decimal Score, decimal MaxScore, decimal Percentage)
export interface SectionResult {
  sectionName: string;
  type: SectionType;
  score: number;
  maxScore: number;
  percentage: number;
}

// ─── Anti-cheat & Thresholds ──────────────────────────────────
// Backend: ThresholdRuleSetDto(Guid Id, decimal MinimumOverallScore,
//          decimal MinimumTechnicalScore, decimal MinimumSoftSkillsScore,
//          int MaxAllowedTabSwitches, int MaxAllowedFocusLosses,
//          bool AutoQualify, bool AutoReject, bool MarkForReview)
export interface ThresholdRules {
  id?: string;
  minimumOverallScore: number;
  minimumTechnicalScore: number;
  minimumSoftSkillsScore: number;
  maxAllowedTabSwitches: number;
  maxAllowedFocusLosses: number;
  autoQualify: boolean;
  autoReject: boolean;
  markForReview?: boolean;
}

// Backend: HRSettingDto { DefaultLanguage, DefaultTimeZone, EmailFromName?, BrandingPrimaryColor? }
export interface HRSettings {
  defaultLanguage: string;
  defaultTimeZone: string;
  emailFromName?: string;
  brandingPrimaryColor?: string;
}

// Backend: AntiCheatConfigDto { TimerEnforcement, RandomizeQuestions, RandomizeAnswers,
//          TabSwitchDetection, FocusLossDetection, TrackTimePerQuestion, TrackAnswerChanges,
//          MaxTabSwitches, MaxFocusLosses, AutoSubmitOnViolation, CameraDetectionEnabled,
//          RequireCameraOn, MaxCameraViolations }
export interface AntiCheatSettings {
  timerEnforcement: boolean;
  randomizeQuestions: boolean;
  randomizeAnswers: boolean;
  tabSwitchDetection: boolean;
  focusLossDetection: boolean;
  trackTimePerQuestion: boolean;
  trackAnswerChanges: boolean;
  maxTabSwitches: number;
  maxFocusLosses: number;
  autoSubmitOnViolation: boolean;
  cameraDetectionEnabled?: boolean;
  requireCameraOn?: boolean;
  maxCameraViolations?: number;
}

// ─── Notifications ────────────────────────────────────────────
// Backend: NotificationDto(Guid Id, string Title, string Message,
//          NotificationType Type, bool IsRead, DateTime CreatedAt)
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  relatedEntityId?: string;
}

// ─── Analytics ────────────────────────────────────────────────
// Backend: HROverviewDto(int TotalCampaigns, int ActiveCampaigns, int TotalApplicants,
//          decimal OverallPassRate, decimal OverallCompletionRate, decimal AverageOverallScore)
export interface HRDashboard {
  totalCampaigns: number;
  activeCampaigns: number;
  totalApplicants: number;
  overallPassRate: number;
  overallCompletionRate: number;
  averageOverallScore: number;
}

// ─── Shared ───────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  statusCode?: number;
}

// ─── Behavior event request ───────────────────────────────────
// Backend: BehaviorEventDto(BehaviorEventType EventType, Guid? QuestionId,
//          string? MetadataJson, DateTime OccurredAt, SeverityLevel Severity)
export interface BehaviorEventRequest {
  eventType: "TabSwitch" | "FocusLoss" | "AnswerChanged" | "QuestionViewed" | "SuspiciousActivity" | "TimerExpired";
  questionId?: string;
  metadataJson?: string;
  occurredAt: string;
  severity: "Low" | "Medium" | "High";
}

// ─── Ranked candidate ─────────────────────────────────────────
// Backend: RankingResultDto(int FinalRank, string CandidateFullName, string CandidateEmail,
//          decimal FinalScore, decimal OverallScore, decimal TechnicalScore, decimal SoftSkillsScore,
//          decimal SkillMatchScore, decimal BehavioralRiskScore,
//          RecommendationStatus RecommendationStatus, IntegrityStatus IntegrityStatus)
export interface RankedCandidate {
  finalRank: number;
  candidateFullName: string;
  candidateEmail: string;
  finalScore: number;
  overallScore: number;
  technicalScore: number;
  softSkillsScore: number;
  skillMatchScore: number;
  behavioralRiskScore: number;
  recommendationStatus: string;
  integrityStatus: string;
  // optional extras some pages add
  applicationId?: string;
}

// ─── Practice history ─────────────────────────────────────────
// Backend: PracticeHistoryDto { AttemptId, AssessmentId, AssessmentName, Status, Percentage?, StartedAt, SubmittedAt? }
export interface PracticeHistory {
  attemptId: string;
  assessmentId: string;
  assessmentName: string;
  status: AttemptStatus;
  percentage?: number;
  startedAt: string;
  submittedAt?: string;
}

// ─── Save answer request ──────────────────────────────────────
// Backend: SaveAnswerDto(Guid QuestionId, Guid? SelectedOptionId, List<Guid>? SelectedOptionIds,
//          string? TextAnswer, int TimeSpentSeconds)
export interface SaveAnswerRequest {
  questionId: string;
  /** Populated for SingleChoice answers only. */
  selectedOptionId?: string | null;
  /** Populated for MultipleChoice answers only. */
  selectedOptionIds?: string[];
  textAnswer?: string;
  timeSpentSeconds: number;
}

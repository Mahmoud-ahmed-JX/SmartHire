using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Domain.Enums
{
    public enum UserRole { Admin = 0, HR = 1, Candidate = 2 }
    public enum EmploymentType
    {
        FullTime = 0, PartTime = 1, Contract = 2, Internship = 3, Freelance = 4, Temporary = 5
    }
    public enum WorkMode { Onsite = 0, Hybrid = 1, Remote = 2 }
    public enum CampaignStatus { Draft = 0, Published = 1, Closed = 2, Archived = 3 }
    public enum ApplicationStatus
    {
        Submitted = 0, AssessmentPending = 1, AssessmentCompleted = 2,
        Qualified = 3, Rejected = 4, Shortlisted = 5, Hired = 6, Withdrawn = 7
    }
    public enum AssessmentStatus { Draft = 0, Published = 1, Archived = 2 }
    public enum AssessmentDifficulty { Easy = 0, Medium = 1, Hard = 2, Mixed = 3 }
    public enum SectionType
    {
        Technical = 0, SoftSkills = 1, Behavioral = 2, General = 3, Coding = 4
    }
    public enum QuestionType
    {
        SingleChoice = 0, MultipleChoice = 1, OpenEnded = 2, Scenario= 3, Coding = 4
    }
    public enum QuestionCategory { Technical = 0, SoftSkills = 1, Behavioral = 2, General = 3 }
    public enum AttemptMode { Real = 0, Practice = 1 }
    public enum AttemptStatus
    {
        InProgress = 0, Submitted = 1, AutoSubmitted = 2, Cancelled =
    3
    }
    public enum IntegrityStatus { Clean = 0, Warning = 1, Flagged = 2, Disqualified = 3 }
    public enum BehaviorEventType
    {
        TabSwitch = 0, FocusLoss = 1, AnswerChanged = 2, QuestionViewed = 3, SuspiciousActivity = 4, TimerExpired = 5, CameraDisabled,
        FaceNotDetected,
        MultipleFacesDetected,
    }
    public enum SeverityLevel { Low = 0, Medium = 1, High = 2 }
    public enum RecommendationStatus
    {
        StrongFit = 0, GoodFit = 1, ReviewNeeded = 2, NotRecommended = 3
    }
    public enum DocumentType { CV = 0, CoverLetter = 1, Certificate = 2, Other = 3 }
    public enum FileOwnerType
    {
        CandidateCV = 0, CandidateCoverLetter = 1, CandidateCertificate = 2, CompanyLogo = 3, PdfImport = 4, Other = 5
    }
    public enum ExtractionStatus { Pending = 0, Processing = 1, Completed = 2, Failed = 3 }
    public enum GapLevel { Low = 0, Medium = 1, High = 2 }
    public enum NotificationType
    {
        ApplicationSubmitted = 0, ApplicationStatusChanged = 1,
        AssessmentInvitation = 2, AssessmentReminder = 3, AssessmentResultReady = 4,
        BehavioralFlagRaised = 5, CampaignPublished = 6, GeneralAnnouncement = 7,
        // Appended for runtime HR coverage (do not reorder existing values).
        AssessmentSubmitted = 8, ManualGradingRequired = 9
    }
}

using SmartHire.Application.Abstractions.Repositories;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Entities.Behavioral;
using SmartHire.Domain.Entities.Candidate;
using SmartHire.Domain.Entities.Companies;
using SmartHire.Domain.Entities.Files;
using SmartHire.Domain.Entities.Filtering;
using SmartHire.Domain.Entities.Hiring;
using SmartHire.Domain.Entities.Identity;
using SmartHire.Domain.Entities.Notifications;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions
{
    public interface IUnitOfWork : IAsyncDisposable
    {

        //#region Candidate
        //IGenericRepository<CandidateProfile> Candidates { get; }
        //IGenericRepository<CandidateSkill> CandidateSkills { get; }
        //IGenericRepository<CandidateDocument> CandidateDocs { get; }
        //IGenericRepository<CandidateSetting> CandidateSettings { get; }
        //IGenericRepository<CandidateSkillGap> SkillGaps { get; }
        //IGenericRepository<CandidateReadinessScore> Readiness { get; }
        //IGenericRepository<CandidateRecommendation> Recommendations { get; }
        //IGenericRepository<CandidateProgressSnapshot> Progress { get; }
        //#endregion

        //#region Company
        //IGenericRepository<Company> Companies { get; }
        //IGenericRepository<HRProfile> HRProfiles { get; }
        //IGenericRepository<CompanySetting> CompanySettings { get; }

        //#endregion
        //#region  Hiring
        //IGenericRepository<HiringCampaign> Campaigns { get; }
        //IGenericRepository<CampaignSkill> CampaignSkills { get; }
        //IGenericRepository<CampaignAssessment> CampaignAssessments { get; }
        //IGenericRepository<JobApplication> Applications { get; }
        //IGenericRepository<ApplicationStatusHistory> StatusHistory { get; }

        //#endregion
        //#region  Assessment
        //IGenericRepository<Assessment> Assessments { get; }
        //IGenericRepository<AssessmentSection> Sections { get; }
        //IGenericRepository<Question> Questions { get; }
        //IGenericRepository<QuestionOption> QuestionOptions { get; }
        //IGenericRepository<AssessmentQuestion> AssessmentQuestions { get; }
        //IGenericRepository<AssessmentAttempt> Attempts { get; }
        //IGenericRepository<AssessmentAnswer> Answers { get; }
        //IGenericRepository<AssessmentResult> Results { get; }
        //IGenericRepository<AssessmentSectionResult> SectionResults { get; }

        //#endregion
        //#region Filtering
        //IGenericRepository<ThresholdRuleSet> ThresholdRuleSets { get; }
        //IGenericRepository<ThresholdRule> ThresholdRules { get; }
        //IGenericRepository<CandidateRankingResult> Rankings { get; }

        //#endregion
        //#region Behavioral
        //IGenericRepository<AssessmentBehaviorEvent> BehaviorEvents { get; }
        //IGenericRepository<BehavioralFlag> BehavioralFlags { get; }
        //IGenericRepository<AntiCheatConfig> AntiCheatConfigs { get; }

        //#endregion
        //#region Files / Notifications
        //IGenericRepository<StoredFile> StoredFiles { get; }
        //IGenericRepository<PdfExtractionJob> PdfJobs { get; }
        //IGenericRepository<ExtractedQuestionDraft> DraftQuestions { get; }
        //IGenericRepository<Notification> Notifications { get; }

        //#endregion

        IGenericRepository<CandidateProfile> Candidates { get; }
        IGenericRepository<CandidateSkill> CandidateSkills { get; }
        IGenericRepository<CandidateDocument> CandidateDocs { get; }

        IGenericRepository<Company> Companies { get; }
        IGenericRepository<HRProfile> HRProfiles { get; }

        IGenericRepository<StoredFile> StoredFiles { get; }
        IGenericRepository<RefreshToken> RefreshTokens { get; }
        Task<int> SaveChangesAsync(CancellationToken ct = default);
        //Task BeginTransactionAsync();
        //Task CommitTransactionAsync();
        //Task RollbackTransactionAsync();
    }
}

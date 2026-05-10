using Microsoft.EntityFrameworkCore.Storage;
using SmartHire.Application.Abstractions;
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
using SmartHire.Infrastricture.Presistence;
using SmartHire.Infrastructure.Presistence.Repositories;
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using static System.Collections.Specialized.BitVector32;
using static System.Net.Mime.MediaTypeNames;

namespace SmartHire.Infrastructure.Presistence
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly SmartHireDbContext _ctx;
        private IDbContextTransaction? _tx;
        public UnitOfWork(SmartHireDbContext ctx)
        {
            _ctx = ctx;
            // Initialise all repositories
            #region InitialiseRepos
            //Candidates = new GenericRepository<CandidateProfile>(ctx);
            //CandidateSkills = new GenericRepository<CandidateSkill>(ctx);
            //CandidateDocs = new GenericRepository<CandidateDocument>(ctx);
            //CandidateSettings = new GenericRepository<CandidateSetting>(ctx);
            //SkillGaps = new GenericRepository<CandidateSkillGap>(ctx);
            //Readiness = new GenericRepository<CandidateReadinessScore>(ctx);
            //Recommendations = new GenericRepository<CandidateRecommendation>(ctx);
            //Progress = new GenericRepository<CandidateProgressSnapshot>(ctx);
            //Companies = new GenericRepository<Company>(ctx);
            //HRProfiles = new GenericRepository<HRProfile>(ctx);
            //CompanySettings = new GenericRepository<CompanySetting>(ctx);
            //Campaigns = new GenericRepository<HiringCampaign>(ctx);
            //CampaignSkills = new GenericRepository<CampaignSkill>(ctx);
            //CampaignAssessments = new GenericRepository<CampaignAssessment>(ctx);
            //Applications = new GenericRepository<JobApplication>(ctx);
            //StatusHistory = new GenericRepository<ApplicationStatusHistory>(ctx);
            //Assessments = new GenericRepository<Assessment>(ctx);
            //Sections = new GenericRepository<AssessmentSection>(ctx);
            //Questions = new GenericRepository<Question>(ctx);
            //QuestionOptions = new GenericRepository<QuestionOption>(ctx);
            //AssessmentQuestions = new GenericRepository<AssessmentQuestion>(ctx);
            //Attempts = new GenericRepository<AssessmentAttempt>(ctx);
            //Answers = new GenericRepository<AssessmentAnswer>(ctx);
            //Results = new GenericRepository<AssessmentResult>(ctx);
            //SectionResults = new GenericRepository<AssessmentSectionResult>(ctx);
            //ThresholdRuleSets = new GenericRepository<ThresholdRuleSet>(ctx);
            //ThresholdRules = new GenericRepository<ThresholdRule>(ctx);
            //Rankings = new GenericRepository<CandidateRankingResult>(ctx);
            //BehaviorEvents = new GenericRepository<AssessmentBehaviorEvent>(ctx);
            //BehavioralFlags = new GenericRepository<BehavioralFlag>(ctx);
            //AntiCheatConfigs = new GenericRepository<AntiCheatConfig>(ctx);
            //StoredFiles = new GenericRepository<StoredFile>(ctx);
            //PdfJobs = new GenericRepository<PdfExtractionJob>(ctx);
            //DraftQuestions = new GenericRepository<ExtractedQuestionDraft>(ctx);
            //Notifications = new GenericRepository<Notification>(ctx); 
            #endregion
            Candidates = new GenericRepository<CandidateProfile>(ctx);
            CandidateSkills = new GenericRepository<CandidateSkill>(ctx);
            CandidateDocs = new GenericRepository<CandidateDocument>(ctx);

            Companies = new GenericRepository<Company>(ctx);
            HRProfiles = new GenericRepository<HRProfile>(ctx);

            StoredFiles = new GenericRepository<StoredFile>(ctx);
            RefreshTokens = new GenericRepository<RefreshToken>(ctx);
        }
        // Property declarations
        #region RepoDeclaration
        //public IGenericRepository<CandidateProfile> Candidates { get; }
        //public IGenericRepository<CandidateSkill> CandidateSkills { get; }
        //public IGenericRepository<CandidateDocument> CandidateDocs { get; }
        //public IGenericRepository<CandidateSetting> CandidateSettings { get; }
        //public IGenericRepository<CandidateSkillGap> SkillGaps { get; }
        //public IGenericRepository<CandidateReadinessScore> Readiness { get; }
        //public IGenericRepository<CandidateRecommendation> Recommendations { get; }
        //public IGenericRepository<CandidateProgressSnapshot> Progress { get; }
        //public IGenericRepository<Company> Companies { get; }
        //public IGenericRepository<HRProfile> HRProfiles { get; }
        //public IGenericRepository<CompanySetting> CompanySettings { get; }
        //public IGenericRepository<HiringCampaign> Campaigns { get; }
        //public IGenericRepository<CampaignSkill> CampaignSkills { get; }
        //public IGenericRepository<CampaignAssessment> CampaignAssessments { get; }
        //public IGenericRepository<JobApplication> Applications { get; }
        //public IGenericRepository<ApplicationStatusHistory> StatusHistory { get; }
        //public IGenericRepository<Assessment> Assessments { get; }
        //public IGenericRepository<AssessmentSection> Sections { get; }
        //public IGenericRepository<Question> Questions { get; }
        //public IGenericRepository<QuestionOption> QuestionOptions { get; }
        //public IGenericRepository<AssessmentQuestion> AssessmentQuestions { get; }
        //public IGenericRepository<AssessmentAttempt> Attempts { get; }
        //public IGenericRepository<AssessmentAnswer> Answers { get; }
        //public IGenericRepository<AssessmentResult> Results { get; }
        //public IGenericRepository<AssessmentSectionResult> SectionResults { get; }
        //public IGenericRepository<ThresholdRuleSet> ThresholdRuleSets { get; }
        //public IGenericRepository<ThresholdRule> ThresholdRules { get; }
        //public IGenericRepository<CandidateRankingResult> Rankings { get; }
        //public IGenericRepository<AssessmentBehaviorEvent> BehaviorEvents { get; }
        //public IGenericRepository<BehavioralFlag> BehavioralFlags { get; }
        //public IGenericRepository<AntiCheatConfig> AntiCheatConfigs { get; }
        //public IGenericRepository<StoredFile> StoredFiles { get; }
        //public IGenericRepository<PdfExtractionJob> PdfJobs { get; }
        //public IGenericRepository<ExtractedQuestionDraft> DraftQuestions { get; }
        //public IGenericRepository<Notification> Notifications { get; } 
        #endregion

        #region oAuthMod
        public IGenericRepository<CandidateProfile> Candidates { get; }
        public IGenericRepository<CandidateSkill> CandidateSkills { get; }
        public IGenericRepository<CandidateDocument> CandidateDocs { get; }

        public IGenericRepository<Company> Companies { get; }
        public IGenericRepository<HRProfile> HRProfiles { get; }

        public IGenericRepository<StoredFile> StoredFiles { get; }
        public IGenericRepository<RefreshToken> RefreshTokens { get; }
        #endregion
        public Task<int> SaveChangesAsync(CancellationToken ct = default) =>
        _ctx.SaveChangesAsync(ct);
        //public async Task BeginTransactionAsync() =>
        //_tx = await _ctx.Database.BeginTransactionAsync();
        //public async Task CommitTransactionAsync()
        //{
        //    if (_tx is null) return;
        //    await _tx.CommitAsync();
        //    _tx = null;
        //}
        //public async Task RollbackTransactionAsync()
        //{
        //    if (_tx is null) return;
        //    await _tx.RollbackAsync();
        //    _tx = null;
        //}
        public async ValueTask DisposeAsync()
        {
            if (_tx is not null) await _tx.DisposeAsync();
            await _ctx.DisposeAsync();
        }
    }
}

using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Domain.Common;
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
using System.Reflection.Emit;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Infrastricture.Presistence
{
    public class SmartHireDbContext
: IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>
    {
        private readonly ICurrentUser? _currentUser;
        public SmartHireDbContext(DbContextOptions<SmartHireDbContext> options,
        ICurrentUser? currentUser = null)
        : base(options) => _currentUser = currentUser;
        // Identity (auto from IdentityDbContext)
        public DbSet<RefreshToken> RefreshTokens { get; set; }
        
        #region Candidate
        public DbSet<CandidateProfile> CandidateProfiles { get; set; }
        public DbSet<CandidateSkill> CandidateSkills { get; set; }
        public DbSet<CandidateDocument> CandidateDocuments { get; set; }
        public DbSet<CandidateEducation> CandidateEducation { get; set; }
        public DbSet<CandidateExperience> CandidateExperience { get; set; }
        public DbSet<CandidateSetting> CandidateSettings { get; set; }
        public DbSet<CandidateRecommendation> CandidateRecommendations { get; set; }
        public DbSet<CandidateReadinessScore> CandidateReadinessScores { get; set; }
        public DbSet<CandidateSkillGap> CandidateSkillGaps { get; set; }
        public DbSet<CandidateProgressSnapshot> CandidateProgress { get; set; }
        #endregion
        
        #region Company
        public DbSet<Company> Companies { get; set; }
        public DbSet<HRProfile> HRProfiles { get; set; }
        public DbSet<CompanySetting> CompanySettings { get; set; }
        #endregion
        
        #region Hiring
        public DbSet<HiringCampaign> HiringCampaigns { get; set; }
        public DbSet<CampaignSkill> CampaignSkills { get; set; }
        public DbSet<CampaignAssessment> CampaignAssessments { get; set; }
        public DbSet<JobApplication> JobApplications { get; set; }
        public DbSet<ApplicationStatusHistory> ApplicationStatusHistory { get; set; }
        #endregion
        
        #region Assessment
        public DbSet<Assessment> Assessments { get; set; }
        public DbSet<AssessmentSection> AssessmentSections { get; set; }
        public DbSet<Question> Questions { get; set; }
        public DbSet<QuestionOption> QuestionOptions { get; set; }
        public DbSet<AssessmentQuestion> AssessmentQuestions { get; set; }
        public DbSet<AssessmentAttempt> AssessmentAttempts { get; set; }
        public DbSet<AssessmentAnswer> AssessmentAnswers { get; set; }
        public DbSet<AssessmentSectionResult> AssessmentSectionResults { get; set; }
        public DbSet<AssessmentResult> AssessmentResults { get; set; }
        #endregion
        
        #region Filtering
        public DbSet<ThresholdRuleSet> ThresholdRuleSets { get; set; }
        public DbSet<ThresholdRule> ThresholdRules { get; set; }
        public DbSet<CandidateRankingResult> CandidateRankingResults { get; set; }
        #endregion

        //public DbSet<CandidateComparisonSnapshot> ComparisonSnapshots { get; set; }
        
        #region Behavioral
        public DbSet<AssessmentBehaviorEvent> BehaviorEvents { get; set; }
        public DbSet<BehavioralFlag> BehavioralFlags { get; set; }
        public DbSet<AntiCheatConfig> AntiCheatConfigs { get; set; }
        #endregion
       
        #region Files&Notifications
        public DbSet<StoredFile> StoredFiles { get; set; }
        public DbSet<PdfExtractionJob> PdfExtractionJobs { get; set; }
        public DbSet<ExtractedQuestionDraft> ExtractedQuestionDrafts { get; set; }
        public DbSet<Notification> Notifications { get; set; } 
        #endregion

        protected override void OnModelCreating(ModelBuilder builder)
        {
            // Set delete behavior to Restrict for all relationships to prevent cascade deletes
            foreach (var relationship in builder.Model.GetEntityTypes()
                .SelectMany(e => e.GetForeignKeys()))
            {
                relationship.DeleteBehavior = DeleteBehavior.Restrict;
            }
            base.OnModelCreating(builder);
            builder.ApplyConfigurationsFromAssembly(typeof(SmartHireDbContext).Assembly);

            // Convert all enums to ints in the database
            foreach (var entityType in builder.Model.GetEntityTypes())
                foreach (var property in entityType.GetProperties())
                    if (property.ClrType.IsEnum)
                        property.SetProviderClrType(typeof(int));

           
        }
        // Override SaveChanges to automatically set CreatedAt, UpdatedAt, CreatedBy, UpdatedBy
        public override async Task<int> SaveChangesAsync(CancellationToken ct = default)
        {
            var now = DateTime.UtcNow;
            var userId = _currentUser?.UserId;
            foreach (var entry in ChangeTracker.Entries<BaseEntity>())
            {
                if (entry.State == EntityState.Added)
                {
                    entry.Entity.CreatedAt = now;
                    entry.Entity.CreatedBy = userId;
                }
                else if (entry.State == EntityState.Modified)
                {
                    entry.Entity.UpdatedAt = now;
                    entry.Entity.UpdatedBy = userId;
                }
            }
            return await base.SaveChangesAsync(ct);
        }
    }
}

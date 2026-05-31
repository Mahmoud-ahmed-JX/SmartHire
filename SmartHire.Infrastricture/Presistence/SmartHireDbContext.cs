// SmartHire.Infrastructure/Persistence/SmartHireDbContext.cs
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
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

namespace SmartHire.Infrastructure.Presistence;

public class SmartHireDbContext
    : IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>
{
    private readonly ICurrentUser? _currentUser;

    public SmartHireDbContext(
        DbContextOptions<SmartHireDbContext> options,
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
    public DbSet<CandidateSavedJob> CandidateSavedJobs { get; set; }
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

    #region Files & Notifications
    public DbSet<StoredFile> StoredFiles { get; set; }
    public DbSet<PdfExtractionJob> PdfExtractionJobs { get; set; }
    public DbSet<ExtractedQuestionDraft> ExtractedQuestionDrafts { get; set; }
    public DbSet<Notification> Notifications { get; set; }
    #endregion

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        optionsBuilder.LogTo(Console.WriteLine, LogLevel.Information);
        optionsBuilder.EnableSensitiveDataLogging();
        base.OnConfiguring(optionsBuilder);
    }
    protected override void OnModelCreating(ModelBuilder builder)
    {
        // Restrict all cascade deletes globally
        foreach (var relationship in builder.Model.GetEntityTypes()
            .SelectMany(e => e.GetForeignKeys()))
        {
            relationship.DeleteBehavior = DeleteBehavior.Restrict;
        }

        base.OnModelCreating(builder);
        builder.ApplyConfigurationsFromAssembly(typeof(SmartHireDbContext).Assembly);

        // Store all enums as ints
        foreach (var entityType in builder.Model.GetEntityTypes())
            foreach (var property in entityType.GetProperties())
                if (property.ClrType.IsEnum)
                    property.SetProviderClrType(typeof(int));
    }

    /// <summary>
    /// Automatically stamps CreatedAt / UpdatedAt / CreatedBy / UpdatedBy
    /// on every BaseEntity before saving.
    ///
    /// FIX: UpdatedAt is now also set on EntityState.Added so the column
    /// is never NULL in the database. Without this, the first UPDATE on
    /// any entity throws DbUpdateConcurrencyException because EF's change
    /// tracker holds NULL as the original value while the WHERE clause
    /// generated by SQL Server cannot match a NULL concurrency token.
    /// </summary>
    public override async Task<int> SaveChangesAsync(CancellationToken ct = default)
    {
        var now = DateTime.UtcNow;
        var userId = _currentUser?.UserId;

        foreach (var entry in ChangeTracker.Entries<BaseEntity>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAt = now;
                entry.Entity.UpdatedAt = now;   // ← THE FIX: never leave UpdatedAt NULL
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
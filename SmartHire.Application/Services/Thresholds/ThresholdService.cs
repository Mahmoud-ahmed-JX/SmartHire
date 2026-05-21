// SmartHire.Application/Services/Thresholds/ThresholdService.cs
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Thresholds;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Entities.Behavioral;
using SmartHire.Domain.Entities.Filtering;
using SmartHire.Domain.Entities.Hiring;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Services.Thresholds;

public class ThresholdService : IThresholdService
{
    private readonly IUnitOfWork _uow;
    private readonly INotificationService _notify;
    private readonly IEmailService _email;

    public ThresholdService(IUnitOfWork uow, INotificationService notify, IEmailService email)
    {
        _uow = uow;
        _notify = notify;
        _email = email;
    }

    // -------------------------------------------------------------------------
    // GET
    // -------------------------------------------------------------------------

    public async Task<ThresholdRuleSetDto> GetAsync(Guid campaignId, Guid companyId)
    {
        await ValidateCampaignOwnershipAsync(campaignId, companyId);

        var ruleset = await _uow.ThresholdRuleSets.Query()
            .Include(r => r.Rules)
            .FirstOrDefaultAsync(r => r.CampaignId == campaignId);

        if (ruleset is null)
            return new ThresholdRuleSetDto
            {
                MinimumOverallScore = 0,
                MinimumTechnicalScore = 0,
                MinimumSoftSkillsScore = 0,
                MaxAllowedTabSwitches = 3,
                MaxAllowedFocusLosses = 5,
                MaxAllowedCameraViolations = 2,
                AutoQualify = false,
                AutoReject = false,
                MarkForReview = false,
                Rules = new List<ThresholdRuleDto>()
            };

        return MapToDto(ruleset);
    }

    // -------------------------------------------------------------------------
    // UPSERT
    // -------------------------------------------------------------------------

    public async Task<ThresholdRuleSetDto> UpsertAsync(
        Guid campaignId, ThresholdRuleSetDto dto, Guid companyId)
    {
        await ValidateCampaignOwnershipAsync(campaignId, companyId);

        var ruleset = await _uow.ThresholdRuleSets.Query(track: true)
            .Include(r => r.Rules)
            .FirstOrDefaultAsync(r => r.CampaignId == campaignId);

        if (ruleset is null)
        {
            ruleset = new ThresholdRuleSet { CampaignId = campaignId };
            await _uow.ThresholdRuleSets.AddAsync(ruleset);
        }

        ruleset.MinimumOverallScore = dto.MinimumOverallScore;
        ruleset.MinimumTechnicalScore = dto.MinimumTechnicalScore;
        ruleset.MinimumSoftSkillsScore = dto.MinimumSoftSkillsScore;
        ruleset.MaxAllowedTabSwitches = dto.MaxAllowedTabSwitches;
        ruleset.MaxAllowedFocusLosses = dto.MaxAllowedFocusLosses;
        ruleset.MaxAllowedCameraViolations = dto.MaxAllowedCameraViolations;
        ruleset.AutoQualify = dto.AutoQualify;
        ruleset.AutoReject = dto.AutoReject;
        ruleset.MarkForReview = dto.MarkForReview;

        ruleset.Rules.Clear();

        if (dto.Rules is not null)
        {
            foreach (var ruleDto in dto.Rules)
            {
                ruleset.Rules.Add(new ThresholdRule
                {
                    ThresholdRuleSetId = ruleset.Id,
                    AssessmentSectionId = ruleDto.AssessmentSectionId,
                    MinimumPercentage = ruleDto.MinimumPercentage
                });
            }
        }

        await _uow.SaveChangesAsync();
        return MapToDto(ruleset);
    }

    // -------------------------------------------------------------------------
    // APPLY TO ALL
    // -------------------------------------------------------------------------

    public async Task ApplyToAllAsync(Guid campaignId, Guid companyId)
    {
        await ValidateCampaignOwnershipAsync(campaignId, companyId);

        var ruleset = await _uow.ThresholdRuleSets.Query()
            .Include(r => r.Rules)
            .FirstOrDefaultAsync(r => r.CampaignId == campaignId);

        if (ruleset is null) return;

        var attempts = await _uow.Attempts.Query(track: true)
            .Where(a => a.CampaignId == campaignId &&
                        a.Mode == AttemptMode.Real &&
                        (a.Status == AttemptStatus.Submitted ||
                         a.Status == AttemptStatus.AutoSubmitted))
            .ToListAsync();

        foreach (var attempt in attempts)
        {
            var result = await _uow.Results.Query(track: true)
                .FirstOrDefaultAsync(r => r.AttemptId == attempt.Id);

            if (result is null) continue;

            await ApplyAsync(attempt, result);
        }
    }

    // -------------------------------------------------------------------------
    // APPLY — called by ScoringService after every real attempt submission
    // -------------------------------------------------------------------------

    public async Task ApplyAsync(AssessmentAttempt attempt, AssessmentResult result)
    {
        if (!attempt.JobApplicationId.HasValue) return;

        var ruleset = await _uow.ThresholdRuleSets.Query()
            .Include(r => r.Rules)
            .FirstOrDefaultAsync(r => r.CampaignId == attempt.CampaignId);

        if (ruleset is null) return;

        bool passed =
            result.OverallScore >= ruleset.MinimumOverallScore &&
            result.TechnicalScore >= ruleset.MinimumTechnicalScore &&
            result.SoftSkillsScore >= ruleset.MinimumSoftSkillsScore &&
            attempt.TabSwitchCount <= ruleset.MaxAllowedTabSwitches &&
            attempt.FocusLossCount <= ruleset.MaxAllowedFocusLosses &&
            attempt.CameraViolationCount <= ruleset.MaxAllowedCameraViolations;

        if (passed && ruleset.Rules.Any())
        {
            var sectionResults = await _uow.SectionResults.Query()
                .Where(sr => sr.AttemptId == attempt.Id)
                .ToListAsync();

            foreach (var rule in ruleset.Rules
                         .Where(r => r.AssessmentSectionId.HasValue))
            {
                var sr = sectionResults.FirstOrDefault(
                    s => s.AssessmentSectionId == rule.AssessmentSectionId);

                if (sr is not null && sr.Percentage < rule.MinimumPercentage)
                {
                    passed = false;
                    break;
                }
            }
        }

        result.PassedThreshold = passed;
        attempt.PassedThreshold = passed;
        attempt.IntegrityStatus = CalculateIntegrity(attempt, ruleset);

        await CreateBehavioralFlagsAsync(attempt, ruleset);

        var app = await _uow.Applications.Query(track: true)
            .FirstAsync(a => a.Id == attempt.JobApplicationId);

        var newStatus = DetermineStatus(passed, ruleset, attempt.IntegrityStatus);
        app.Status = newStatus;

        await _uow.StatusHistory.AddAsync(new ApplicationStatusHistory
        {
            JobApplicationId = app.Id,
            FromStatus = ApplicationStatus.AssessmentCompleted,
            ToStatus = newStatus,
            ChangedAt = DateTime.UtcNow
        });

        // ── Load candidate + campaign for notification and email ─────────────────
        var candidate = await _uow.Candidates.Query()
            .Include(c => c.User)
            .FirstOrDefaultAsync(c => c.Id == attempt.CandidateProfileId);

        var campaign = await _uow.Campaigns.Query()
            .Include(c => c.Company)
            .FirstOrDefaultAsync(c => c.Id == attempt.CampaignId);

        if (candidate is not null && campaign is not null)
        {
            var title = passed ? "Application Qualified" : "Application Not Qualified";
            var msg = passed
                ? $"Congratulations! You passed the threshold for " +
                  $"{campaign.Title} at {campaign.Company.Name}."
                : $"Unfortunately you did not meet the minimum threshold " +
                  $"for {campaign.Title} at {campaign.Company.Name}.";

            // In-app notification
            await _notify.CreateAsync(
                candidate.UserId,
                title,
                msg,
                NotificationType.ApplicationStatusChanged,
                app.Id);

            // Email — fire and forget, never block the pipeline
            var emailCopy = candidate.User.Email!;
            var nameCopy = candidate.User.FullName;
            var titleCopy = campaign.Title;
            var companyCopy = campaign.Company.Name;
            var statusCopy = newStatus.ToString();

            _ = Task.Run(async () =>
            {
                try
                {
                    await _email.SendApplicationStatusAsync(
                        emailCopy,
                        nameCopy,
                        titleCopy,
                        companyCopy,
                        statusCopy);
                }
                catch
                {
                    // Email failure must never crash the threshold pipeline
                }
            });
        }

        await _uow.SaveChangesAsync();
    }

    // -------------------------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------------------------

    private async Task ValidateCampaignOwnershipAsync(Guid campaignId, Guid companyId)
    {
        var exists = await _uow.Campaigns.Query()
            .AnyAsync(c => c.Id == campaignId && c.CompanyId == companyId);

        if (!exists)
            throw new NotFoundException("Campaign", campaignId);
    }

    private static ThresholdRuleSetDto MapToDto(ThresholdRuleSet r) => new()
    {
        MinimumOverallScore = r.MinimumOverallScore,
        MinimumTechnicalScore = r.MinimumTechnicalScore,
        MinimumSoftSkillsScore = r.MinimumSoftSkillsScore,
        MaxAllowedTabSwitches = r.MaxAllowedTabSwitches,
        MaxAllowedFocusLosses = r.MaxAllowedFocusLosses,
        MaxAllowedCameraViolations = r.MaxAllowedCameraViolations,
        AutoQualify = r.AutoQualify,
        AutoReject = r.AutoReject,
        MarkForReview = r.MarkForReview,
        Rules = r.Rules.Select(x => new ThresholdRuleDto
        {
            AssessmentSectionId = x.AssessmentSectionId,
            MinimumPercentage = x.MinimumPercentage
        }).ToList()
    };

    private static IntegrityStatus CalculateIntegrity(
        AssessmentAttempt a, ThresholdRuleSet r)
    {
        if (a.TabSwitchCount > r.MaxAllowedTabSwitches * 2 ||
            a.FocusLossCount > r.MaxAllowedFocusLosses * 2 ||
            a.CameraViolationCount > r.MaxAllowedCameraViolations * 2)
            return IntegrityStatus.Flagged;

        if (a.TabSwitchCount > r.MaxAllowedTabSwitches ||
            a.FocusLossCount > r.MaxAllowedFocusLosses ||
            a.CameraViolationCount > r.MaxAllowedCameraViolations)
            return IntegrityStatus.Warning;

        return IntegrityStatus.Clean;
    }

    private static ApplicationStatus DetermineStatus(
        bool passed, ThresholdRuleSet r, IntegrityStatus integrity)
    {
        if (integrity == IntegrityStatus.Flagged)
            return ApplicationStatus.Rejected;

        if (passed && r.AutoQualify)
            return ApplicationStatus.Qualified;

        if (!passed && r.AutoReject)
            return ApplicationStatus.Rejected;

        return ApplicationStatus.AssessmentCompleted;
    }

    private async Task CreateBehavioralFlagsAsync(
    AssessmentAttempt attempt, ThresholdRuleSet ruleset)
    {
        // Tab switch flag
        if (attempt.TabSwitchCount > ruleset.MaxAllowedTabSwitches)
        {
            var severity = attempt.TabSwitchCount > ruleset.MaxAllowedTabSwitches * 2
                ? SeverityLevel.High
                : SeverityLevel.Medium;

            await _uow.BehavioralFlags.AddAsync(new BehavioralFlag
            {
                AttemptId = attempt.Id,
                CandidateProfileId = attempt.CandidateProfileId,
                CampaignId = attempt.CampaignId,
                FlagType = "ExcessiveTabSwitching",
                Severity = severity,
                Description = $"Candidate switched tabs {attempt.TabSwitchCount} times. " +
                                     $"Maximum allowed: {ruleset.MaxAllowedTabSwitches}.",
                IsResolved = false,
                CreatedAt = DateTime.UtcNow
            });
        }

        // Focus loss flag
        if (attempt.FocusLossCount > ruleset.MaxAllowedFocusLosses)
        {
            var severity = attempt.FocusLossCount > ruleset.MaxAllowedFocusLosses * 2
                ? SeverityLevel.High
                : SeverityLevel.Medium;

            await _uow.BehavioralFlags.AddAsync(new BehavioralFlag
            {
                AttemptId = attempt.Id,
                CandidateProfileId = attempt.CandidateProfileId,
                CampaignId = attempt.CampaignId,
                FlagType = "ExcessiveFocusLoss",
                Severity = severity,
                Description = $"Candidate lost focus {attempt.FocusLossCount} times. " +
                                     $"Maximum allowed: {ruleset.MaxAllowedFocusLosses}.",
                IsResolved = false,
                CreatedAt = DateTime.UtcNow
            });
        }

        // Camera violation flag
        if (attempt.CameraViolationCount > ruleset.MaxAllowedCameraViolations)
        {
            var severity = attempt.CameraViolationCount > ruleset.MaxAllowedCameraViolations * 2
                ? SeverityLevel.High
                : SeverityLevel.Medium;

            await _uow.BehavioralFlags.AddAsync(new BehavioralFlag
            {
                AttemptId = attempt.Id,
                CandidateProfileId = attempt.CandidateProfileId,
                CampaignId = attempt.CampaignId,
                FlagType = "CameraViolation",
                Severity = severity,
                Description = $"Candidate had {attempt.CameraViolationCount} camera violations. " +
                                     $"Maximum allowed: {ruleset.MaxAllowedCameraViolations}.",
                IsResolved = false,
                CreatedAt = DateTime.UtcNow
            });
        }

        // Flagged integrity — add a high severity summary flag
        if (attempt.IntegrityStatus == IntegrityStatus.Flagged)
        {
            await _uow.BehavioralFlags.AddAsync(new BehavioralFlag
            {
                AttemptId = attempt.Id,
                CandidateProfileId = attempt.CandidateProfileId,
                CampaignId = attempt.CampaignId,
                FlagType = "IntegrityFlagged",
                Severity = SeverityLevel.High,
                Description = "Candidate's attempt was flagged for integrity violations. " +
                                     "Manual review required.",
                IsResolved = false,
                CreatedAt = DateTime.UtcNow
            });
        }
    }
}
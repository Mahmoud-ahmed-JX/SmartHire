// SmartHire.Application/Services/Thresholds/ThresholdService.cs
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Entities.Filtering;
using SmartHire.Domain.Entities.Hiring;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Services.Thresholds;

public class ThresholdService : IThresholdService
{
    private readonly IUnitOfWork _uow;
    private readonly INotificationService _notify;

    public ThresholdService(IUnitOfWork uow, INotificationService notify)
    {
        _uow    = uow;
        _notify = notify;
    }

    // -------------------------------------------------------------------------
    // Sprint 5 — required by ScoringService after every real attempt submission
    // -------------------------------------------------------------------------

    public async Task ApplyAsync(AssessmentAttempt attempt, AssessmentResult result)
    {
        // Only runs for real campaign attempts that have a job application
        if (!attempt.JobApplicationId.HasValue) return;

        // No ruleset = no thresholds configured for this campaign, skip
        var ruleset = await _uow.ThresholdRuleSets.Query()
            .Include(r => r.Rules)
            .FirstOrDefaultAsync(r => r.CampaignId == attempt.CampaignId);

        if (ruleset is null) return;

        // --- Check overall score thresholds ---
        bool passed =
            result.OverallScore    >= ruleset.MinimumOverallScore    &&
            result.TechnicalScore  >= ruleset.MinimumTechnicalScore  &&
            result.SoftSkillsScore >= ruleset.MinimumSoftSkillsScore &&
            attempt.TabSwitchCount <= ruleset.MaxAllowedTabSwitches  &&
            attempt.FocusLossCount <= ruleset.MaxAllowedFocusLosses;

        // --- Check per-section thresholds (only if overall passed) ---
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

        // --- Update result and attempt ---
        result.PassedThreshold  = passed;
        attempt.PassedThreshold = passed;
        attempt.IntegrityStatus = CalculateIntegrity(attempt, ruleset);

        // --- Update JobApplication status ---
        var app = await _uow.Applications.Query(track: true)
            .FirstAsync(a => a.Id == attempt.JobApplicationId);

        var newStatus = DetermineStatus(passed, ruleset, attempt.IntegrityStatus);
        app.Status = newStatus;

        // Record status history
        await _uow.StatusHistory.AddAsync(new ApplicationStatusHistory
        {
            JobApplicationId = app.Id,
            FromStatus       = ApplicationStatus.AssessmentCompleted,
            ToStatus         = newStatus,
            ChangedAt        = DateTime.UtcNow
        });

        // --- Notify candidate ---
        var title = passed ? "Application Qualified" : "Application Not Qualified";
        var msg   = passed
            ? "Congratulations! You passed the assessment threshold."
            : "Unfortunately you did not meet the minimum threshold for this position.";

        var candidate = await _uow.Candidates.Query()
         .FirstOrDefaultAsync(c => c.Id == attempt.CandidateProfileId);

        if (candidate is not null)
            await _notify.CreateAsync(
                candidate.UserId,
                title, msg,
                NotificationType.ApplicationStatusChanged,
                app.Id);
    }

    // -------------------------------------------------------------------------
    // Sprint 6 — leave as NotImplementedException until HR threshold endpoints
    // -------------------------------------------------------------------------

    //public Task<ThresholdRuleSetDto> GetAsync(Guid campaignId)
    //    => throw new NotImplementedException("Implemented in Sprint 6.");

    //public Task<ThresholdRuleSetDto> UpsertAsync(Guid campaignId, ThresholdRuleSetDto dto)
    //    => throw new NotImplementedException("Implemented in Sprint 6.");

    //public Task ApplyToAllAsync(Guid campaignId)
    //    => throw new NotImplementedException("Implemented in Sprint 6.");

    // -------------------------------------------------------------------------
    // Private helpers — required by ApplyAsync
    // -------------------------------------------------------------------------

    /// <summary>
    /// Determines the candidate's integrity status based on how many
    /// times they exceeded the allowed tab switches and focus losses.
    /// - Double the limit  → Flagged
    /// - Over the limit    → Warning
    /// - Within the limit  → Clean
    /// </summary>
    private static IntegrityStatus CalculateIntegrity(
        AssessmentAttempt a, ThresholdRuleSet r)
    {
        if (a.TabSwitchCount > r.MaxAllowedTabSwitches * 2 ||
            a.FocusLossCount > r.MaxAllowedFocusLosses  * 2)
            return IntegrityStatus.Flagged;

        if (a.TabSwitchCount > r.MaxAllowedTabSwitches ||
            a.FocusLossCount > r.MaxAllowedFocusLosses)
            return IntegrityStatus.Warning;

        return IntegrityStatus.Clean;
    }

    /// <summary>
    /// Decides the new JobApplication status based on:
    /// - Integrity (Flagged = auto reject regardless of score)
    /// - AutoQualify / AutoReject flags on the ruleset
    /// - MarkForReview flag
    /// </summary>
    private static ApplicationStatus DetermineStatus(
        bool passed, ThresholdRuleSet r, IntegrityStatus integrity)
    {
        // Flagged integrity overrides everything
        if (integrity == IntegrityStatus.Flagged)
            return ApplicationStatus.Rejected;

        if (passed && r.AutoQualify)
            return ApplicationStatus.Qualified;

        if (!passed && r.AutoReject)
            return ApplicationStatus.Rejected;

        // MarkForReview or failed without AutoReject → HR will review manually
        return ApplicationStatus.AssessmentCompleted;
    }
}

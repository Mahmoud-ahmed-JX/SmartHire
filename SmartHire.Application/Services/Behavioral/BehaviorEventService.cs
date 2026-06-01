// SmartHire.Application/Services/Behavioral/BehaviorEventService.cs
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Behavioral;
using SmartHire.Domain.Entities.Behavioral;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Services.Behavioral;


public class BehaviorEventService : IBehaviorEventService
{
    private readonly IUnitOfWork _uow;
    private readonly INotificationService _notify;

    public BehaviorEventService(IUnitOfWork uow, INotificationService notify)
        => (_uow, _notify) = (uow, notify);

    public async Task RecordAsync(Guid attemptId, BehaviorEventDto dto, Guid candidateId)
    {
        // Guard — attempt must exist AND belong to this candidate
        var attempt = await _uow.Attempts.Query(track: true)
            .FirstOrDefaultAsync(a =>
                a.Id == attemptId &&
                a.CandidateProfileId == candidateId)  // ← ownership check
            ?? throw new NotFoundException("Attempt", attemptId);

        if (attempt.Status != AttemptStatus.InProgress)
            throw new ConflictException(
                "Cannot record behavior events for a completed or submitted attempt.");

        // Save the event
        await _uow.BehaviorEvents.AddAsync(new AssessmentBehaviorEvent
        {
            AttemptId = attemptId,
            EventType = dto.EventType,
            QuestionId = dto.QuestionId,
            MetadataJson = dto.MetadataJson,
            OccurredAt = dto.OccurredAt,
            Severity = dto.Severity
        });

        // Update counters
        if (dto.EventType == BehaviorEventType.TabSwitch) attempt.TabSwitchCount++;
        if (dto.EventType == BehaviorEventType.FocusLoss) attempt.FocusLossCount++;

        if (dto.EventType == BehaviorEventType.CameraDisabled ||
            dto.EventType == BehaviorEventType.FaceNotDetected ||
            dto.EventType == BehaviorEventType.MultipleFacesDetected)
            attempt.CameraViolationCount++;

        // Create BehavioralFlag the first time a counter crosses its threshold.
        // Only applies to real (campaign-linked) attempts.
        if (attempt.CampaignId.HasValue)
        {
            var config = await _uow.AntiCheatConfigs.Query()
                .FirstOrDefaultAsync(c =>
                    c.CampaignId == attempt.CampaignId ||
                    c.AssessmentId == attempt.AssessmentId);

            int maxTabs   = config?.MaxTabSwitches    ?? 3;
            int maxFocus  = config?.MaxFocusLosses    ?? 5;
            int maxCamera = config?.MaxCameraViolations ?? 3;

            BehavioralFlag? raisedFlag = null;

            if (dto.EventType == BehaviorEventType.TabSwitch && attempt.TabSwitchCount == maxTabs + 1)
            {
                raisedFlag = new BehavioralFlag
                {
                    AttemptId = attemptId,
                    CandidateProfileId = candidateId,
                    CampaignId = attempt.CampaignId,
                    FlagType = "TabSwitch",
                    Severity = SeverityLevel.High,
                    Description = $"Tab switches exceeded limit ({attempt.TabSwitchCount}/{maxTabs}).",
                    IsResolved = false
                };
                await _uow.BehavioralFlags.AddAsync(raisedFlag);
                attempt.IntegrityStatus = IntegrityStatus.Flagged;
            }

            if (dto.EventType == BehaviorEventType.FocusLoss && attempt.FocusLossCount == maxFocus + 1)
            {
                raisedFlag = new BehavioralFlag
                {
                    AttemptId = attemptId,
                    CandidateProfileId = candidateId,
                    CampaignId = attempt.CampaignId,
                    FlagType = "FocusLoss",
                    Severity = SeverityLevel.Medium,
                    Description = $"Focus losses exceeded limit ({attempt.FocusLossCount}/{maxFocus}).",
                    IsResolved = false
                };
                await _uow.BehavioralFlags.AddAsync(raisedFlag);
                if (attempt.IntegrityStatus < IntegrityStatus.Flagged)
                    attempt.IntegrityStatus = IntegrityStatus.Warning;
            }

            if ((dto.EventType == BehaviorEventType.CameraDisabled ||
                 dto.EventType == BehaviorEventType.FaceNotDetected ||
                 dto.EventType == BehaviorEventType.MultipleFacesDetected) &&
                 attempt.CameraViolationCount == maxCamera + 1)
            {
                raisedFlag = new BehavioralFlag
                {
                    AttemptId = attemptId,
                    CandidateProfileId = candidateId,
                    CampaignId = attempt.CampaignId,
                    FlagType = "CameraViolation",
                    Severity = SeverityLevel.High,
                    Description = $"Camera violations exceeded limit ({attempt.CameraViolationCount}/{maxCamera}).",
                    IsResolved = false
                };
                await _uow.BehavioralFlags.AddAsync(raisedFlag);
                attempt.IntegrityStatus = IntegrityStatus.Flagged;
            }

            // Notify all HR of the campaign's company the first time a flag is raised.
            // RelatedEntityId = campaignId; the HR route falls back to the flat
            // /hr/behavioral-flags page regardless of the id.
            if (raisedFlag is not null)
            {
                var company = await _uow.Campaigns.Query()
                    .Where(c => c.Id == attempt.CampaignId)
                    .Select(c => new { c.CompanyId, c.Title })
                    .FirstOrDefaultAsync();

                if (company is not null)
                {
                    var hrUserIds = await _uow.HRProfiles.Query()
                        .Where(h => h.CompanyId == company.CompanyId)
                        .Select(h => h.UserId)
                        .ToListAsync();

                    foreach (var hrUserId in hrUserIds)
                        await _notify.CreateAsync(
                            hrUserId,
                            "Behavioral Flag Raised",
                            $"An attempt in {company.Title} was flagged: {raisedFlag.Description}",
                            NotificationType.BehavioralFlagRaised,
                            attempt.CampaignId);
                }
            }
        }

        await _uow.SaveChangesAsync();
    }
}
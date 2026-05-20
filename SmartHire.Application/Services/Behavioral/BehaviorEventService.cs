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

    public BehaviorEventService(IUnitOfWork uow) => _uow = uow;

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

        await _uow.SaveChangesAsync();
    }
}
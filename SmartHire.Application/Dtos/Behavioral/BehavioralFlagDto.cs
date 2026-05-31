using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Behavioral
{
    // Per-flag entry (legacy shape). Kept for internal use.
    public record BehavioralFlagDto(
        Guid Id,
        Guid AttemptId,
        Guid CandidateProfileId,
        string CandidateFullName,
        string FlagType,
        SeverityLevel Severity,
        string Description,
        bool IsResolved,
        DateTime CreatedAt
    );

    // Aggregated view for the BehavioralFlags HR page.
    // One row per attempt, with all flags rolled up so the frontend can
    // render candidate-level stats and a flag list.
    public record BehavioralFlagSummaryDto(
        Guid Id,                       // attempt id — used as flag-group id
        Guid CandidateId,
        Guid? JobApplicationId,        // application id — used to link to applicant profile
        string CandidateName,
        string? CampaignTitle,
        DateTime? AppliedAt,
        decimal? OverallScore,
        decimal? IntegrityScore,       // 100 = clean, decreases with severity
        int? TimeSpentMinutes,
        int? TabSwitches,
        int? FocusLosses,
        int? AnswerChanges,
        bool Resolved,
        List<BehavioralFlagItemDto> Flags
    );

    public record BehavioralFlagItemDto(
        Guid Id,
        string Type,
        string Severity,    // "high" | "medium" | "low"
        string Value,
        int? Threshold,
        bool IsResolved
    );
}

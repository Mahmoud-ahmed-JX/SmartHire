using SmartHire.Application.Dtos.Candidates;
using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;

namespace SmartHire.Application.Dtos.Campaigns
{
    // Rich applicant profile returned by GET /api/hr/campaigns/{cid}/applicants/{aid}.
    // Drives ApplicantProfile.tsx including assessment results, section breakdown,
    // skills radar, behavioural insights, documents, education & experience.
    public record ApplicantProfileDto(
        Guid Id,
        Guid CandidateId,
        string CandidateName,
        string Email,
        string? Phone,
        string? Location,
        DateTime AppliedAt,
        ApplicationStatus Status,
        decimal? OverallScore,
        decimal? TechnicalScore,
        decimal? SoftSkillsScore,
        string? ProfessionalSummary,
        List<CandidateSkillDto> Skills,
        List<ApplicantExperienceDto> Experiences,
        List<ApplicantEducationDto> Educations,
        List<ApplicantDocumentDto> Documents,
        List<ApplicantSectionResultDto> SectionResults,
        ApplicantBehavioralStatsDto? BehavioralStats
    );

    public record ApplicantExperienceDto(
        string Title,
        string Company,
        string Period
    );

    public record ApplicantEducationDto(
        string Degree,
        string Institution,
        string Period
    );

    public record ApplicantDocumentDto(
        Guid Id,
        string OriginalFileName,
        string DownloadUrl
    );

    public record ApplicantSectionResultDto(
        string SectionName,
        decimal Score,
        decimal MaxScore,
        decimal Percentage
    );

    public record ApplicantBehavioralStatsDto(
        int? TimeSpentMinutes,
        int? AnswerChanges,
        int? TabSwitches,
        int? FocusLosses,
        string? IntegrityStatus     // "Clean" | "Suspicious" | "Critical"
    );
}

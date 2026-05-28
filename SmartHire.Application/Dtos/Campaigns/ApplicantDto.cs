using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Campaigns
{
    // Frontend (ApplicantsPipeline.tsx) reads: id, candidateId, candidateName,
    // email, appliedAt, status, overallScore, technicalScore, softSkillsScore,
    // experienceYears, finalRank.
    public record ApplicantDto(
        Guid Id,
        Guid CandidateId,
        string CandidateName,
        string Email,
        ApplicationStatus Status,
        DateTime AppliedAt,
        decimal? OverallScore,
        decimal? TechnicalScore,
        decimal? SoftSkillsScore,
        int? ExperienceYears,
        int? FinalRank
    );
}

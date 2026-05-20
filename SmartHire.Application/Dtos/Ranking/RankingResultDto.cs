using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Ranking
{
    public record RankingResultDto(
    
    int FinalRank,
    decimal FinalScore,
    decimal OverallScore,
    decimal TechnicalScore,
    decimal SoftSkillsScore,
    decimal SkillMatchScore,
    decimal BehavioralRiskScore,
    RecommendationStatus RecommendationStatus,
    IntegrityStatus IntegrityStatus,

    
    string CandidateFullName,
    string CandidateEmail,

    
    Guid CandidateProfileId,
    Guid JobApplicationId,
    ApplicationStatus ApplicationStatus,
    DateTime GeneratedAt
);
}

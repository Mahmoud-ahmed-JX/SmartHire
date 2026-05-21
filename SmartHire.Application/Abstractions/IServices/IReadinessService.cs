using SmartHire.Application.Dtos.Insights;
using SmartHire.Domain.Entities.Assessments;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface IReadinessService
    {
        Task RecalculateAsync(Guid candidateId, AssessmentAttempt attempt,
        List<AssessmentSectionResult> sectionResults);
        Task<ReadinessScoreDto?> GetAsync(Guid candidateId);
        Task<List<SkillGapDto>> GetSkillGapsAsync(Guid candidateId);
        Task<List<RecommendationDto>> GetRecommendationsAsync(Guid candidateId);
        Task<List<ProgressSnapshotDto>> GetProgressAsync(Guid candidateId);
    }
}

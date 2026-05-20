using SmartHire.Application.Dtos.Ranking;
using SmartHire.Domain.Entities.Assessments;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface IRankingService
    {
        Task UpsertAsync(AssessmentAttempt attempt, AssessmentResult result);
        Task RecalculateRanksAsync(Guid campaignId,Guid companyId);
        Task<List<RankingResultDto>> GetShortlistAsync(Guid campaignId, Guid companyId);
        Task<List<RankingResultDto>> CompareAsync(Guid campaignId, Guid[] candidateIds, Guid companyId);
    }
}

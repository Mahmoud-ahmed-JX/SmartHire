using SmartHire.Application.Dtos.Thresholds;
using SmartHire.Domain.Entities.Assessments;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface IThresholdService
    {
        Task<ThresholdRuleSetDto> GetAsync(Guid campaignId, Guid companyId);
        Task<ThresholdRuleSetDto> UpsertAsync(Guid campaignId, ThresholdRuleSetDto dto, Guid companyId);
        Task ApplyToAllAsync(Guid campaignId, Guid companyId);
        Task ApplyAsync(AssessmentAttempt attempt, AssessmentResult result); // unchanged
    }
}

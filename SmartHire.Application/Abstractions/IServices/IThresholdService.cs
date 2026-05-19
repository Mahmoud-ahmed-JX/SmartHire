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
        Task ApplyAsync(AssessmentAttempt attempt, AssessmentResult result);
        //Task<ThresholdRuleSetDto> GetAsync(Guid campaignId);
        //Task<ThresholdRuleSetDto> UpsertAsync(Guid campaignId, ThresholdRuleSetDto dto);
        //Task ApplyToAllAsync(Guid campaignId);
    }
}

using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Assessments;
using SmartHire.Application.Dtos.Attempts;
using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface IAttemptService
    {
        Task<List<AssessmentDto>> GetAvailableAsync(Guid candidateId);
        Task<List<AssessmentDto>> GetPracticeListAsync();
        Task<AttemptStateDto> StartAsync(Guid assessmentId, Guid? campaignId);
        Task<QuestionForAttemptDto?> GetNextQuestionAsync(Guid attemptId);
        Task<AttemptStateDto> GetStateAsync(Guid attemptId);
        Task SaveAnswerAsync(Guid attemptId, SaveAnswerDto dto);
        Task<AssessmentResultDto> SubmitAsync(Guid attemptId, AttemptMode? expectedMode = null);
        Task<AssessmentResultDto> GetResultAsync(Guid attemptId, Guid candidateId);
        Task<PagedResult<PracticeHistoryDto>> GetPracticeHistoryAsync(Guid candidateId, int page,
        int size);
    }
}

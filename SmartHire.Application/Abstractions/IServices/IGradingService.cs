// SmartHire.Application/Abstractions/IServices/IGradingService.cs
using SmartHire.Application.Dtos.Attempts;

namespace SmartHire.Application.Abstractions.IServices;

public interface IGradingService
{
    /// <summary>
    /// Returns all submitted attempts for the given company that still have at
    /// least one ungraded manual answer (IsManualGradingRequired &amp;&amp; !IsManuallyGraded).
    /// </summary>
    Task<List<PendingGradingAttemptDto>> GetPendingAttemptsAsync(Guid companyId);

    /// <summary>
    /// Returns the full list of manual-grading-required answers for a specific attempt,
    /// verifying that the attempt belongs to a campaign owned by the requesting company.
    /// </summary>
    Task<List<AttemptAnswerForGradingDto>> GetAnswersForGradingAsync(Guid attemptId, Guid companyId);

    /// <summary>
    /// Saves an HR grade for a single answer. If this is the last ungraded manual
    /// answer for the attempt, triggers FinalizeGradingAsync automatically.
    /// </summary>
    Task GradeAnswerAsync(Guid attemptId, Guid answerId, GradeAnswerDto dto, Guid hrProfileId, Guid companyId);

    /// <summary>
    /// Grades multiple answers for an attempt in one request.
    /// Validates all scores before writing any. Triggers FinalizeGradingAsync
    /// when every manual answer for the attempt is graded.
    /// </summary>
    Task BatchGradeAnswersAsync(Guid attemptId, BatchGradeAnswersDto dto, Guid hrProfileId, Guid companyId);
}

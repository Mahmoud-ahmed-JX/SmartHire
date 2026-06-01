using SmartHire.Application.Dtos.Attempts;
using SmartHire.Domain.Entities.Assessments;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface IScoringService
    {
        Task<AssessmentResultDto> ScoreAttemptAsync(AssessmentAttempt attempt);

        /// <summary>
        /// Called by GradingService after HR grades the last manual answer.
        /// Recalculates scores incorporating ManualScore values, then runs
        /// threshold, ranking, readiness, and notifies the candidate.
        /// </summary>
        Task FinalizeGradingAsync(Guid attemptId);
    }
}

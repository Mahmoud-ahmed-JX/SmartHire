using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Domain.Entities.Assessments
{
    public class AssessmentAnswer : BaseEntity
    {
        public Guid AttemptId { get; set; }
        public Guid QuestionId { get; set; }
        public Guid? SelectedOptionId { get; set; }

        /// <summary>
        /// Stores multiple selected option IDs as a JSON array for MultipleChoice questions.
        /// Null for SingleChoice answers (which use SelectedOptionId instead).
        /// Example value: "[\"guid1\",\"guid2\"]"
        /// </summary>
        public string? SelectedOptionIdsJson { get; set; }

        public string? TextAnswer { get; set; }
        public bool IsCorrect { get; set; }
        public decimal ScoreAwarded { get; set; }
        public int TimeSpentSeconds { get; set; }
        public int AnswerChangeCount { get; set; }
        public DateTime? AnsweredAt { get; set; }
        // ── Manual grading fields ─────────────────────────────────────────────────
        /// <summary>
        /// True for OpenEnded / Scenario / Coding answers that need HR review.
        /// Set by AttemptService.SaveAnswerAsync when the answer is saved.
        /// </summary>
        public bool IsManualGradingRequired { get; set; }

        /// <summary>True after HR has assigned a score to this answer.</summary>
        public bool IsManuallyGraded { get; set; }

        /// <summary>Score awarded by HR (0 – max). Null until graded.</summary>
        public decimal? ManualScore { get; set; }

        /// <summary>Optional feedback/comment left by the HR grader.</summary>
        public string? ManualFeedback { get; set; }

        /// <summary>HRProfile.Id of the grader. Null until graded.</summary>
        public Guid? GradedByHRId { get; set; }

        /// <summary>UTC timestamp of when grading occurred. Null until graded.</summary>
        public DateTime? GradedAt { get; set; }

        public AssessmentAttempt Attempt { get; set; } = default!;
        public Question Question { get; set; } = default!;
        public QuestionOption? SelectedOption { get; set; }
    }
}

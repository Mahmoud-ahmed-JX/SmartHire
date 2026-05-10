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
        public string? TextAnswer { get; set; }
        public bool IsCorrect { get; set; }
        public decimal ScoreAwarded { get; set; }
        public int TimeSpentSeconds { get; set; }
        public int AnswerChangeCount { get; set; }
        public DateTime? AnsweredAt { get; set; }
        public AssessmentAttempt Attempt { get; set; } = default!;
        public Question Question { get; set; } = default!;
        public QuestionOption? SelectedOption { get; set; }
    }
}

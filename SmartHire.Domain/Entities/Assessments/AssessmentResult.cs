using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Domain.Entities.Assessments
{
    public class AssessmentResult : BaseEntity
    {
        public Guid AttemptId { get; set; }
        public decimal OverallScore { get; set; }
        public decimal TechnicalScore { get; set; }
        public decimal SoftSkillsScore { get; set; }
        public bool PassedThreshold { get; set; }
        public RecommendationStatus RecommendationStatus { get; set; }
        /// <summary>
        /// False while at least one manual-grading answer is still pending review.
        /// True once all answers are auto-graded or HR has graded all manual answers.
        /// </summary>
        public bool IsFinalized { get; set; }
        public AssessmentAttempt Attempt { get; set; } = default!;
    }

    public class AssessmentSectionResult : BaseEntity
    {
        public Guid AttemptId { get; set; }
        public Guid AssessmentSectionId { get; set; }
        public decimal Score { get; set; }
        public decimal MaxScore { get; set; }
        public decimal Percentage { get; set; }
        public AssessmentAttempt Attempt { get; set; } = default!;
        public AssessmentSection Section { get; set; } = default!;
    }
}

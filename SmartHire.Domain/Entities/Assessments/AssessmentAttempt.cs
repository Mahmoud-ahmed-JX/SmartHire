using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Domain.Entities.Assessments
{
    public class AssessmentAttempt : BaseEntity
    {
        public Guid AssessmentId { get; set; }
        public Guid? CampaignId { get; set; }
        public Guid? JobApplicationId { get; set; }
        public Guid CandidateProfileId { get; set; }
        public AttemptMode Mode { get; set; }
        public AttemptStatus Status { get; set; } = AttemptStatus.InProgress;
        public DateTime StartedAt { get; set; }
        public DateTime? SubmittedAt { get; set; }
        public DateTime ExpiresAt { get; set; }
        public int CurrentQuestionIndex { get; set; }
        public decimal TotalScore { get; set; }
        public decimal TechnicalScore { get; set; }
        public decimal SoftSkillsScore { get; set; }
        public decimal Percentage { get; set; }
        public bool PassedThreshold { get; set; }
        /// <summary>
        /// True when the attempt has at least one answer that still requires HR manual grading.
        /// Cleared to false by ScoringService.FinalizeGradingAsync after all answers are graded.
        /// </summary>
        public bool HasPendingManualGrading { get; set; }
        public IntegrityStatus IntegrityStatus { get; set; } = IntegrityStatus.Clean;
        public int TabSwitchCount { get; set; }
        public int FocusLossCount { get; set; }
        public int CameraViolationCount { get; set; }
        public Assessment Assessment { get; set; } = default!;
        public CandidateProfile CandidateProfile { get; set; } = default!;
        public JobApplication? JobApplication { get; set; }
        public ICollection<AssessmentAnswer> Answers { get; set; } = new List<AssessmentAnswer>();
        public ICollection<AssessmentBehaviorEvent> BehaviorEvents { get; set; } = new List<AssessmentBehaviorEvent>();
        public AssessmentResult? Result { get; set; }
        public ICollection<AssessmentSectionResult> SectionResults { get; set; } = new List<AssessmentSectionResult>();
    }
}

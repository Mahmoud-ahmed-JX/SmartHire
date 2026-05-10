

namespace SmartHire.Domain.Entities.Behavioral
{
    public class AssessmentBehaviorEvent : BaseEntity
    {
        public Guid AttemptId { get; set; }
        public BehaviorEventType EventType { get; set; }
        public Guid? QuestionId { get; set; }
        public string? MetadataJson { get; set; }
        public DateTime OccurredAt { get; set; }
        public SeverityLevel Severity { get; set; }
        public AssessmentAttempt Attempt { get; set; } = default!;
    }
    
    
}

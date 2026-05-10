

namespace SmartHire.Domain.Entities.Hiring
{
    public class ApplicationStatusHistory : BaseEntity
    {
        public Guid JobApplicationId { get; set; }
        public ApplicationStatus FromStatus { get; set; }
        public ApplicationStatus ToStatus { get; set; }
        public DateTime ChangedAt { get; set; }
        public Guid? ChangedByUserId { get; set; }
        public string? Reason { get; set; }
        public JobApplication JobApplication { get; set; } = default!;
    }
}





namespace SmartHire.Domain.Entities.Assessments
{
    public class Assessment : BaseEntity, ISoftDelete
    {
        public Guid CompanyId { get; set; }
        public Guid CreatedByHRId { get; set; }
        public string Name { get; set; } = default!;
        public string? Description { get; set; }
        public string? Instructions { get; set; }
        public int DurationMinutes { get; set; }
        public AssessmentDifficulty Difficulty { get; set; }
        public AssessmentStatus Status { get; set; } = AssessmentStatus.Draft;
        public bool IsReusable { get; set; } = false;

        /// <summary>
        /// When true, candidate exams deliver one question at a time selected by the
        /// adaptive algorithm: Medium first, then Hard/Easy based on correctness.
        /// Only SingleChoice questions participate in adaptive branching.
        /// </summary>
        public bool IsAdaptive { get; set; } = false;

        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
        
        public Company Company { get; set; } = default!;
        public HRProfile CreatedBy { get; set; } = default!;
        public ICollection<AssessmentSection> Sections { get; set; } = new List<AssessmentSection>();
        public ICollection<CampaignAssessment> CampaignLinks { get; set; } = new List<CampaignAssessment>();
        public ICollection<AssessmentAttempt> Attempts { get; set; } = new List<AssessmentAttempt>();
        public AntiCheatConfig? AntiCheatConfig { get; set; }
    }
}

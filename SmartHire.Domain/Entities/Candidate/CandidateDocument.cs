

namespace SmartHire.Domain.Entities.Candidate
{
    public class CandidateDocument : BaseEntity, ISoftDelete
    {
        public Guid CandidateProfileId { get; set; }
        public Guid StoredFileId { get; set; }
        public DocumentType DocumentType { get; set; }
        public bool IsDefault { get; set; }
        public DateTime UploadedAt { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
        public CandidateProfile CandidateProfile { get; set; } = default!;
        public StoredFile StoredFile { get; set; } = default!;
    }
}

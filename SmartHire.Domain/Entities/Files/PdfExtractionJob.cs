

namespace SmartHire.Domain.Entities.Files
{
    public class PdfExtractionJob : BaseEntity
    {
        public Guid UploadedFileId { get; set; }
        public Guid CompanyId { get; set; }
        public Company Company { get; set; } = default!;
        public ExtractionStatus Status { get; set; } = ExtractionStatus.Pending;
        public string? ExtractedText { get; set; }
        public string? ErrorMessage { get; set; }
        public DateTime? CompletedAt { get; set; }
        public StoredFile UploadedFile { get; set; } = default!;
        public ICollection<ExtractedQuestionDraft> Drafts { get; set; } = new List<ExtractedQuestionDraft>();
        
       
    }
}

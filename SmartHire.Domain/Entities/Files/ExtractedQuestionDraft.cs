

namespace SmartHire.Domain.Entities.Files
{
    public class ExtractedQuestionDraft : BaseEntity
    {
        public Guid PdfExtractionJobId { get; set; }
        public string QuestionText { get; set; } = default!;
        public QuestionType QuestionType { get; set; }
        public AssessmentDifficulty Difficulty { get; set; }
        public QuestionCategory Category { get; set; }
        public string? SuggestedOptionsJson { get; set; }
        public string? SuggestedCorrectAnswer { get; set; }
        public bool IsSelected { get; set; }
        public PdfExtractionJob Job { get; set; } = default!;
    }
}

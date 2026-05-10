using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Domain.Entities.Assessments
{
    public class Question : BaseEntity, ISoftDelete
    {
        public Guid? CompanyId { get; set; } // null = global
        public Guid? CreatedByHRId { get; set; }
        public string Text { get; set; } = default!;
        public QuestionType Type { get; set; }
        public QuestionCategory Category { get; set; }
        public string? Topic { get; set; }
        public AssessmentDifficulty Difficulty { get; set; }
        public int ScorePoints { get; set; }
        public string? CodeSnippet { get; set; }
        public string? ImageUrl { get; set; }
        public string? Explanation { get; set; }
        public bool IsArchived { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
        public Company? Company { get; set; }
        public ICollection<QuestionOption> Options { get; set; } = new List<QuestionOption>();
        public ICollection<AssessmentQuestion> AssessmentQuestions { get; set; } = new List<AssessmentQuestion>();
    }
}

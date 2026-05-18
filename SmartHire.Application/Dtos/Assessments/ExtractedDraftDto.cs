using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Assessments
{
    public class ExtractedDraftDto
    {
        public Guid Id { get; set; }

        public string QuestionText { get; set; } = default!;

        public QuestionType QuestionType { get; set; }

        public AssessmentDifficulty Difficulty { get; set; }

        public QuestionCategory Category { get; set; }

        public string? SuggestedOptionsJson { get; set; }

        public bool IsSelected { get; set; }
    }
}

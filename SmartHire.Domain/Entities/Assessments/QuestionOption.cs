using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Domain.Entities.Assessments
{
    public class QuestionOption : BaseEntity
    {
        public Guid QuestionId { get; set; }
        public string Text { get; set; } = default!;
        public bool IsCorrect { get; set; }
        public int OrderIndex { get; set; }
        public Question Question { get; set; } = default!;
    }
}

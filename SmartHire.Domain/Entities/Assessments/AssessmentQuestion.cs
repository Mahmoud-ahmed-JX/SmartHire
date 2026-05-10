using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Domain.Entities.Assessments
{
    public class AssessmentQuestion : BaseEntity
    {
        public Guid AssessmentSectionId { get; set; }
        public Guid QuestionId { get; set; }
        public int OrderIndex { get; set; }
        public int? ScorePointsOverride { get; set; }
        public AssessmentSection Section { get; set; } = default!;
        public Question Question { get; set; } = default!;
    }
}

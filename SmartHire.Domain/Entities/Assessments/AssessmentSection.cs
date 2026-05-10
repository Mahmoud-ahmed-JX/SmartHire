using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Domain.Entities.Assessments
{
    public class AssessmentSection : BaseEntity
    {
        public Guid AssessmentId { get; set; }
        public string Name { get; set; } = default!;
        public SectionType Type { get; set; }
        public decimal WeightPercentage { get; set; }
        public int? TimeLimitMinutes { get; set; }
        public AssessmentDifficulty Difficulty { get; set; }
        public int OrderIndex { get; set; }
        public Assessment Assessment { get; set; } = default!;
        public ICollection<AssessmentQuestion> AssessmentQuestions { get; set; } = new List<AssessmentQuestion>();
    }
}

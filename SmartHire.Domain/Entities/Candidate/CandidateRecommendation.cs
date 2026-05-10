using SmartHire.Domain.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Domain.Entities.Candidate
{
    public class CandidateRecommendation : BaseEntity
    {
        public Guid CandidateProfileId { get; set; }
        public string Title { get; set; } = default!;
        public string Body { get; set; } = default!;
        public string? RelatedSkill { get; set; }
        public int Priority { get; set; } = 1; // 1=high
        public bool IsDismissed { get; set; }
        public CandidateProfile CandidateProfile { get; set; } = default!;
    }
}

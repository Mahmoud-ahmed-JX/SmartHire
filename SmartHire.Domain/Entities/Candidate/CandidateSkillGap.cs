using SmartHire.Domain.Common;
using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Domain.Entities.Candidate
{
    public class CandidateSkillGap : BaseEntity
    {
        public Guid CandidateProfileId { get; set; }
        public string SkillName { get; set; } = default!;
        public decimal CurrentScore { get; set; }
        public decimal TargetScore { get; set; }
        public GapLevel GapLevel { get; set; }
        public string RecommendationText { get; set; } = default!;
        public CandidateProfile CandidateProfile { get; set; } = default!;
    }
}

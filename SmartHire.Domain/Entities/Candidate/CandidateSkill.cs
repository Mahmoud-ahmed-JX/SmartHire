using SmartHire.Domain.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Domain.Entities.Candidate
{
    public class CandidateSkill : BaseEntity
    {
        public Guid CandidateProfileId { get; set; }
        public string SkillName { get; set; } = default!;
        public string? Level { get; set; } // Beginner / Intermediate / Advanced
        public CandidateProfile CandidateProfile { get; set; } = default!;
    }
}

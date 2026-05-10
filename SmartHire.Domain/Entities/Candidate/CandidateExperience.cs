using SmartHire.Domain.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Domain.Entities.Candidate
{
    public class CandidateExperience : BaseEntity
    {
        public Guid CandidateProfileId { get; set; }
        public string Company { get; set; } = default!;
        public string Position { get; set; } = default!;
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; } // null = current
        public string? Description { get; set; }
        public CandidateProfile CandidateProfile { get; set; } = default!;
    }
}

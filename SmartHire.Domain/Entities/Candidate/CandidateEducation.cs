using SmartHire.Domain.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Domain.Entities.Candidate
{
    public class CandidateEducation : BaseEntity
    {
        public Guid CandidateProfileId { get; set; }
        public string Institution { get; set; } = default!;
        public string Degree { get; set; } = default!;
        public string? FieldOfStudy { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public string? Description { get; set; }
        public CandidateProfile CandidateProfile { get; set; } = default!;
    }
}

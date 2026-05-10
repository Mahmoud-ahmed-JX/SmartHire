using SmartHire.Domain.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Domain.Entities.Candidate
{
    public class CandidateReadinessScore : BaseEntity
    {
        public Guid CandidateProfileId { get; set; }
        public string? TargetRole { get; set; }
        public decimal OverallReadinessPercentage { get; set; }
        public decimal TechnicalReadiness { get; set; }
        public decimal SoftSkillsReadiness { get; set; }
        public decimal ConsistencyScore { get; set; }
        public decimal CompletionScore { get; set; }
        public DateTime LastCalculatedAt { get; set; }
        public CandidateProfile CandidateProfile { get; set; } = default!;
    }
}

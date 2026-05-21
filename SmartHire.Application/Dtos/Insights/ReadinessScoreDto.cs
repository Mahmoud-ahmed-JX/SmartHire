using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Insights
{
    public class ReadinessScoreDto
    {
        public decimal OverallReadinessPercentage { get; set; }
        public decimal TechnicalReadiness { get; set; }
        public decimal SoftSkillsReadiness { get; set; }
        public decimal ConsistencyScore { get; set; }
        public decimal CompletionScore { get; set; }
        public DateTime LastCalculatedAt { get; set; }
    }
}

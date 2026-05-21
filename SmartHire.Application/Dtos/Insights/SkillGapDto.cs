using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Insights
{
    public class SkillGapDto
    {
        public Guid Id { get; set; }
        public string SkillName { get; set; } = string.Empty;
        public decimal CurrentScore { get; set; }
        public decimal TargetScore { get; set; }
        public GapLevel GapLevel { get; set; }
        public string RecommendationText { get; set; } = string.Empty;
    }
}

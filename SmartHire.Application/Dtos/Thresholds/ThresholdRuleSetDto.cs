using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Thresholds
{
    public class ThresholdRuleSetDto
    {
        public decimal MinimumOverallScore { get; set; }
        public decimal MinimumTechnicalScore { get; set; }
        public decimal MinimumSoftSkillsScore { get; set; }
        public int MaxAllowedTabSwitches { get; set; }   // ← add this
        public int MaxAllowedFocusLosses { get; set; }   // ← add this
        public bool AutoQualify { get; set; }
        public bool AutoReject { get; set; }
        public bool MarkForReview { get; set; }
        public int MaxAllowedCameraViolations { get; set; }
        public List<ThresholdRuleDto>? Rules { get; set; }
    }
    public class ThresholdRuleDto
    {
        public Guid? AssessmentSectionId { get; set; }
        public decimal MinimumPercentage { get; set; }
    }
}

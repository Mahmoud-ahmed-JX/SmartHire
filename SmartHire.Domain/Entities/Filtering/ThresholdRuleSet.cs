using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Domain.Entities.Filtering
{
    public class ThresholdRuleSet : BaseEntity
    {
        public Guid CampaignId { get; set; }
        public decimal MinimumOverallScore { get; set; }
        public decimal MinimumTechnicalScore { get; set; }
        public decimal MinimumSoftSkillsScore { get; set; }
        public int MaxAllowedTabSwitches { get; set; } = 3;
        public int MaxAllowedFocusLosses { get; set; } = 5;
        public int MaxAllowedCameraViolations { get; set; } = 3;
        public bool AutoQualify { get; set; }
        public bool AutoReject { get; set; }
        public bool MarkForReview { get; set; }
        public HiringCampaign Campaign { get; set; } = default!;
        public ICollection<ThresholdRule> Rules { get; set; } = new List<ThresholdRule>();
    }
    public class ThresholdRule : BaseEntity
    {
        public Guid ThresholdRuleSetId { get; set; }
        public Guid? AssessmentSectionId { get; set; }
        public decimal MinimumPercentage { get; set; }
        public ThresholdRuleSet RuleSet { get; set; } = default!;
        public AssessmentSection? Section { get; set; }
    }
}

using FluentValidation;
using SmartHire.Application.Dtos.Thresholds;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Validation.Thresholds
{
    public class ThresholdRuleSetDtoValidator : AbstractValidator<ThresholdRuleSetDto>
    {
        public ThresholdRuleSetDtoValidator()
        {
            RuleFor(x => x.MinimumOverallScore).InclusiveBetween(0, 100);
            RuleFor(x => x.MinimumTechnicalScore).InclusiveBetween(0, 100);
            RuleFor(x => x.MinimumSoftSkillsScore).InclusiveBetween(0, 100);
            RuleFor(x => x.MaxAllowedTabSwitches).GreaterThanOrEqualTo(0);
            RuleFor(x => x.MaxAllowedFocusLosses).GreaterThanOrEqualTo(0);
            RuleFor(x => x.MaxAllowedCameraViolations).GreaterThanOrEqualTo(0);
        }
    }
}

using FluentValidation;
using SmartHire.Application.Dtos.Behavioral;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Validation
{
    // SmartHire.Application/Validators/AntiCheatConfigDtoValidator.cs
    // SmartHire.Application/Validators/AntiCheatConfigDtoValidator.cs
    // SmartHire.Application/Validators/AntiCheatConfigDtoValidator.cs
    public class AntiCheatConfigDtoValidator : AbstractValidator<AntiCheatConfigDto>
    {
        public AntiCheatConfigDtoValidator()
        {
            // --- Numeric limits ---
            RuleFor(x => x.MaxTabSwitches)
                .GreaterThanOrEqualTo(0)
                .WithMessage("MaxTabSwitches must be 0 or greater.")
                .LessThanOrEqualTo(50)
                .WithMessage("MaxTabSwitches cannot exceed 50.");

            RuleFor(x => x.MaxFocusLosses)
                .GreaterThanOrEqualTo(0)
                .WithMessage("MaxFocusLosses must be 0 or greater.")
                .LessThanOrEqualTo(50)
                .WithMessage("MaxFocusLosses cannot exceed 50.");

            RuleFor(x => x.MaxCameraViolations)
                .GreaterThanOrEqualTo(0)
                .WithMessage("MaxCameraViolations must be 0 or greater.")
                .LessThanOrEqualTo(50)
                .WithMessage("MaxCameraViolations cannot exceed 50.");

            // --- Detection must be enabled to set a meaningful limit ---
            RuleFor(x => x.MaxTabSwitches)
                .Equal(0)
                .When(x => !x.TabSwitchDetection)
                .WithMessage("MaxTabSwitches should be 0 when TabSwitchDetection is disabled.");

            RuleFor(x => x.MaxFocusLosses)
                .Equal(0)
                .When(x => !x.FocusLossDetection)
                .WithMessage("MaxFocusLosses should be 0 when FocusLossDetection is disabled.");

            // --- Camera conditional rules ---
            RuleFor(x => x.RequireCameraOn)
                .Equal(true)
                .When(x => x.CameraDetectionEnabled)
                .WithMessage("RequireCameraOn must be true when CameraDetectionEnabled is true.");

            RuleFor(x => x.MaxCameraViolations)
                .Equal(0)
                .When(x => !x.CameraDetectionEnabled)
                .WithMessage("MaxCameraViolations should be 0 when CameraDetectionEnabled is disabled.");

            // --- AutoSubmit requires at least one detection enabled ---
            RuleFor(x => x.AutoSubmitOnViolation)
                .Must((dto, autoSubmit) =>
                    !autoSubmit ||
                    dto.TabSwitchDetection ||
                    dto.FocusLossDetection ||
                    dto.CameraDetectionEnabled)
                .WithMessage("AutoSubmitOnViolation requires at least one detection to be enabled.");
        }
    }
}

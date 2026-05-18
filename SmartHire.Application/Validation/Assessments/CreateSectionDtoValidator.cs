// SmartHire.Application/Validation/Assessments/CreateSectionDtoValidator.cs
using FluentValidation;
using SmartHire.Application.Dtos.Assessments;

namespace SmartHire.Application.Validation.Assessments;

/// <summary>
/// Gap-filler (not in the PDF's 15.11). Enforces per-section
/// DTO rules from the Part 8 validation table. The cross-section
/// rule "all weights must sum to 100" is intentionally NOT here —
/// that needs every section and is checked in
/// AssessmentService.PublishAsync.
/// </summary>
public class CreateSectionDtoValidator : AbstractValidator<CreateSectionDto>
{
    public CreateSectionDtoValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Section name is required.")
            .MaximumLength(200);

        RuleFor(x => x.WeightPercentage)
            .InclusiveBetween(0, 100)
            .WithMessage("Section weight must be between 0 and 100.");

        RuleFor(x => x.TimeLimitMinutes)
            .GreaterThan(0)
            .When(x => x.TimeLimitMinutes.HasValue)
            .WithMessage("Section time limit must be greater than 0 when set.");

        RuleFor(x => x.OrderIndex)
            .GreaterThanOrEqualTo(0);
    }
}

// SmartHire.Application/Validation/Assessments/CreateAssessmentDtoValidator.cs
using FluentValidation;
using SmartHire.Application.Dtos.Assessments;

namespace SmartHire.Application.Validation.Assessments;

/// <summary>
/// From the Ultimate guide, section 15.11 (page 78).
/// DTO-shape rules only. Heavy assessment integrity
/// (weights == 100, section has questions, MCQ has a correct
/// option) is enforced at publish time in AssessmentService.PublishAsync.
/// </summary>
public class CreateAssessmentDtoValidator : AbstractValidator<CreateAssessmentDto>
{
    public CreateAssessmentDtoValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Assessment name is required.")
            .MaximumLength(200);

        RuleFor(x => x.DurationMinutes)
            .GreaterThan(0).WithMessage("Duration must be greater than 0 minutes.");
    }
}

/// <summary>
/// Update uses the same shape rules as Create.
/// </summary>
public class UpdateAssessmentDtoValidator : AbstractValidator<UpdateAssessmentDto>
{
    public UpdateAssessmentDtoValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Assessment name is required.")
            .MaximumLength(200);

        RuleFor(x => x.DurationMinutes)
            .GreaterThan(0).WithMessage("Duration must be greater than 0 minutes.");
    }
}

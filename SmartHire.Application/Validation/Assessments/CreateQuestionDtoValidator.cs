// SmartHire.Application/Validation/Assessments/CreateQuestionDtoValidator.cs
using FluentValidation;
using SmartHire.Application.Dtos.Assessments;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Validation.Assessments;

/// <summary>
/// Gap-filler (not in the PDF's 15.11). Gives HR fast feedback
/// while building a question. The "MCQ has a correct option"
/// rule is ALSO kept in AssessmentService.PublishAsync, because
/// questions added from the bank or from PDF extraction never
/// pass through this validator — publish is the real safety net.
/// </summary>
public class CreateQuestionDtoValidator : AbstractValidator<CreateQuestionDto>
{
    private static bool IsChoiceType(QuestionType t) =>
        t == QuestionType.SingleChoice || t == QuestionType.MultipleChoice;

    public CreateQuestionDtoValidator()
    {
        RuleFor(x => x.Text)
            .NotEmpty().WithMessage("Question text is required.");

        RuleFor(x => x.ScorePoints)
            .GreaterThan(0).WithMessage("Score points must be greater than 0.");

        // --- Choice-type questions only ---

        RuleFor(x => x.Options)
            .NotEmpty()
            .When(x => IsChoiceType(x.Type))
            .WithMessage("Single/Multiple choice questions must have options.");

        RuleFor(x => x.Options)
            .Must(opts => opts != null && opts.Count >= 2)
            .When(x => IsChoiceType(x.Type))
            .WithMessage("Choice questions must have at least 2 options.");

        RuleFor(x => x.Options)
            .Must(opts => opts != null && opts.Any(o => o.IsCorrect))
            .When(x => IsChoiceType(x.Type))
            .WithMessage("Choice questions must have at least one correct option.");

        // SingleChoice: exactly one correct answer.
        RuleFor(x => x.Options)
            .Must(opts => opts != null && opts.Count(o => o.IsCorrect) == 1)
            .When(x => x.Type == QuestionType.SingleChoice)
            .WithMessage("Single choice questions must have exactly one correct option.");

        RuleForEach(x => x.Options)
            .SetValidator(new CreateOptionDtoValidator())
            .When(x => IsChoiceType(x.Type));
    }
}

public class CreateOptionDtoValidator : AbstractValidator<CreateOptionDto>
{
    public CreateOptionDtoValidator()
    {
        RuleFor(x => x.Text)
            .NotEmpty().WithMessage("Option text is required.");

        RuleFor(x => x.OrderIndex)
            .GreaterThanOrEqualTo(0);
    }
}

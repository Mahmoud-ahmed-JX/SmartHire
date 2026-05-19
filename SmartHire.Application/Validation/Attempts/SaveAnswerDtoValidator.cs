using FluentValidation;
using SmartHire.Application.Dtos.Attempts;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Validation.Attempts
{
    public class SaveAnswerDtoValidator : AbstractValidator<SaveAnswerDto>
    {
        public SaveAnswerDtoValidator()
        {
            RuleFor(x => x.QuestionId).NotEmpty();
            RuleFor(x => x.TimeSpentSeconds).GreaterThanOrEqualTo(0);
        }
    }
}

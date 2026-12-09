using BibliaOnline.Application.Dtos;
using FluentValidation;

namespace BibliaOnline.Application.Validation;

public class CreateChallengeRequestValidator : AbstractValidator<CreateChallengeRequest>
{
    public CreateChallengeRequestValidator()
    {
        RuleFor(x => x.BibleVersionId).NotEmpty();
        RuleFor(x => x.Title).MaximumLength(80);
        RuleFor(x => x.QuestionCount).InclusiveBetween(5, 20);
    }
}

public class SubmitChallengeRequestValidator : AbstractValidator<SubmitChallengeRequest>
{
    public SubmitChallengeRequestValidator()
    {
        RuleFor(x => x.Answers).NotNull().Must(a => a.Count is >= 1 and <= 20);
    }
}

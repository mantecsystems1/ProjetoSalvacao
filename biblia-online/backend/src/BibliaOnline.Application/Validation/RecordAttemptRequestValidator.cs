using BibliaOnline.Application.Dtos;
using BibliaOnline.Domain.Entities;
using FluentValidation;

namespace BibliaOnline.Application.Validation;

public class RecordAttemptRequestValidator : AbstractValidator<RecordAttemptRequest>
{
    public RecordAttemptRequestValidator()
    {
        RuleFor(x => x.Game).Must(g => GameKinds.All.Contains(g)).WithMessage("Jogo desconhecido.");
        RuleFor(x => x.Total).InclusiveBetween(1, 100);
        RuleFor(x => x.Score).GreaterThanOrEqualTo(0).LessThanOrEqualTo(x => x.Total);
    }
}

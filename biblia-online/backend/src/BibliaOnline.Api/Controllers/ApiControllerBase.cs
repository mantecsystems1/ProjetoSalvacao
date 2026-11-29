using FluentValidation.Results;
using Microsoft.AspNetCore.Mvc;

namespace BibliaOnline.Api.Controllers;

/// <summary>
/// Base dos controllers: todo erro sai como ProblemDetails (application/problem+json),
/// o mesmo formato do ExceptionHandlingMiddleware. As extensões "message" e "errors"
/// mantêm compatibilidade com o frontend.
/// </summary>
public abstract class ApiControllerBase : ControllerBase
{
    protected ObjectResult Problem(int status, string message) =>
        BuildProblem(status, message, errors: null);

    protected ObjectResult ValidationFailed(ValidationResult result) =>
        BuildProblem(
            StatusCodes.Status400BadRequest,
            "Erro de validação.",
            result.Errors.Select(e => new { e.PropertyName, e.ErrorMessage }).ToArray());

    private ObjectResult BuildProblem(int status, string message, object? errors)
    {
        var problem = new ProblemDetails
        {
            Status = status,
            Title = message,
            Detail = message,
            Instance = HttpContext?.Request.Path
        };
        problem.Extensions["message"] = message;
        if (errors is not null)
            problem.Extensions["errors"] = errors;

        return new ObjectResult(problem)
        {
            StatusCode = status,
            ContentTypes = { "application/problem+json" }
        };
    }
}

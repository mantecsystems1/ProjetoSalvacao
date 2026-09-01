using System.Net;
using System.Text.Json;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;

namespace BibliaOnline.Api.Middleware;

public sealed class ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger, IHostEnvironment env)
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Erro não tratado ao processar {Method} {Path}.", context.Request.Method, context.Request.Path);
            await WriteProblemAsync(context, ex);
        }
    }

    private Task WriteProblemAsync(HttpContext context, Exception exception)
    {
        if (context.Response.HasStarted)
            throw exception;

        var (status, title, detail, errors) = Map(exception);

        var problem = new ProblemDetails
        {
            Status = status,
            Title = title,
            Detail = env.IsDevelopment() ? detail : title,
            Instance = context.Request.Path
        };

        if (errors is not null)
            problem.Extensions["errors"] = errors;

        context.Response.Clear();
        context.Response.ContentType = "application/problem+json";
        context.Response.StatusCode = status;

        return context.Response.WriteAsync(JsonSerializer.Serialize(problem, JsonOptions));
    }

    private static (int Status, string Title, string Detail, IDictionary<string, string[]>? Errors) Map(Exception exception) =>
        exception switch
        {
            ValidationException validation => (
                (int)HttpStatusCode.BadRequest,
                "Erro de validação.",
                validation.Message,
                validation.Errors
                    .GroupBy(e => e.PropertyName)
                    .ToDictionary(g => g.Key, g => g.Select(x => x.ErrorMessage).ToArray())
            ),
            KeyNotFoundException keyNotFound => (
                (int)HttpStatusCode.NotFound,
                "Recurso não encontrado.",
                keyNotFound.Message,
                null
            ),
            UnauthorizedAccessException unauthorized => (
                (int)HttpStatusCode.Forbidden,
                "Acesso negado.",
                unauthorized.Message,
                null
            ),
            InvalidOperationException invalidOperation => (
                (int)HttpStatusCode.Conflict,
                "Operação inválida.",
                invalidOperation.Message,
                null
            ),
            _ => (
                (int)HttpStatusCode.InternalServerError,
                "Erro interno no servidor.",
                exception.Message,
                null
            )
        };
}

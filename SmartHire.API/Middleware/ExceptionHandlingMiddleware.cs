// SmartHire.API/Middleware/ExceptionHandlingMiddleware.cs
using SmartHire.Application.Common;
using SmartHire.Application.Common.Exceptions;

namespace SmartHire.API.Middleware;

/// <summary>
/// Global exception handler. Sits at the very top of the middleware
/// pipeline so every unhandled exception is caught and returned as a
/// consistent ApiResponse JSON body with the correct HTTP status code.
///
/// Mapped exceptions:
///   AppValidationException → 400 Bad Request  (with error list)
///   NotFoundException      → 404 Not Found
///   ForbiddenException     → 403 Forbidden
///   ConflictException      → 409 Conflict
///   Any other Exception    → 500 Internal Server Error (message hidden from client)
/// </summary>
public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(
        RequestDelegate next,
        ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next   = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext ctx)
    {
        try
        {
            await _next(ctx);
        }
        catch (AppValidationException ex)
        {
            await WriteAsync(ctx, 400, "Validation failed.", ex.Errors);
        }
        catch (NotFoundException ex)
        {
            await WriteAsync(ctx, 404, ex.Message);
        }
        catch (ForbiddenException ex)
        {
            await WriteAsync(ctx, 403, ex.Message);
        }
        catch (ConflictException ex)
        {
            await WriteAsync(ctx, 409, ex.Message);
        }
        catch (Exception ex)
        {
            // Log the full exception internally but never expose
            // stack traces or internal messages to the client
            _logger.LogError(ex, "Unhandled exception on {Method} {Path}",
                ctx.Request.Method, ctx.Request.Path);

            await WriteAsync(ctx, 500, "An unexpected error occurred.");
        }
    }

    private static Task WriteAsync(
        HttpContext ctx,
        int statusCode,
        string message,
        IEnumerable<string>? errors = null)
    {
        ctx.Response.StatusCode  = statusCode;
        ctx.Response.ContentType = "application/json";

        return ctx.Response.WriteAsJsonAsync(
            ApiResponse<object>.Fail(
                message,
                (errors ?? Enumerable.Empty<string>()).ToArray()));
    }
}

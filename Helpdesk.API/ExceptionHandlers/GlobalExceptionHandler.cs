
using Helpdesk.BLL.Exceptions;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace Helpdesk.API.ExceptionHandlers
{
    public class GlobalExceptionHandler : IExceptionHandler
    {
        private readonly ILogger<GlobalExceptionHandler> _logger;

        public GlobalExceptionHandler(
            ILogger<GlobalExceptionHandler> logger)
        {
            _logger = logger;
        }

        public async ValueTask<bool> TryHandleAsync(
            HttpContext httpContext,
            Exception exception,
            CancellationToken cancellationToken)
        {
            // Do not modify an already started response
            if (httpContext.Response.HasStarted)
            {
                return false;
            }

            // Do not attempt to write to a cancelled request
            if (cancellationToken.IsCancellationRequested)
            {
                return false;
            }

            // Map exception to HTTP response information
            var (statusCode, title, detail) = exception switch
            {
                DuplicateUserException => (
                    StatusCodes.Status409Conflict,
                    "Conflict",
                    "Registration could not be completed."
                ),

                RegistrationValidationException => (
                    StatusCodes.Status400BadRequest,
                    "Bad Request",
                    "Registration validation failed."
                ),

                LoginFailedException => (
                    StatusCodes.Status401Unauthorized,
                    "Unauthorized",
                    "Invalid email or password."
                ),

                BadHttpRequestException badRequest => (
                    badRequest.StatusCode,
                    "Request rejected",
                    "The HTTP request could not be processed."
                ),

                _ => (
                    StatusCodes.Status500InternalServerError,
                    "Internal Server Error",
                    "An unexpected error occurred."
                )
            };

            var traceId = httpContext.TraceIdentifier;

            // Log the exception according to its severity
            if (statusCode >= 500)
            {
                _logger.LogError(
                    exception,
                    "Unhandled exception {ExceptionType}. " +
                    "Path: {Path}, TraceId: {TraceId}",
                    exception.GetType().Name,
                    httpContext.Request.Path,
                    traceId);
            }
            else if (exception is LoginFailedException)
            {
                _logger.LogWarning(
                    "Authentication failed. " +
                    "Path: {Path}, TraceId: {TraceId}",
                    httpContext.Request.Path,
                    traceId);
            }
            else
            {
                _logger.LogInformation(
                    "Request rejected with status {StatusCode}. " +
                    "Exception: {ExceptionType}, " +
                    "Path: {Path}, TraceId: {TraceId}",
                    statusCode,
                    exception.GetType().Name,
                    httpContext.Request.Path,
                    traceId);
            }

            // Create standardized error response
            var problemDetails = new ProblemDetails
            {
                Status = statusCode,
                Title = title,
                Detail = detail,
                Instance = httpContext.Request.Path
            };

            // Add request identifier
            problemDetails.Extensions["traceId"] = traceId;

            // Include safe registration validation errors
            if (exception is RegistrationValidationException
                validationException)
            {
                problemDetails.Extensions["errors"] =
                    validationException.Errors;
            }

            // Set actual HTTP response status
            httpContext.Response.StatusCode = statusCode;

            // Prevent caching of error responses
            httpContext.Response.Headers["Cache-Control"] =
                "no-store";

            // Write standardized JSON error response
            await httpContext.Response.WriteAsJsonAsync(
                problemDetails,
                options: null,
                contentType: "application/problem+json",
                cancellationToken: cancellationToken);

            // Notify middleware that exception was handled
            return true;
        }
    }
}

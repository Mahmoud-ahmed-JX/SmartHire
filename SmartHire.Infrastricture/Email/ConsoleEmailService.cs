// Placeholder — logs emails to console in development.
// Replace with SendGrid / SMTP in production.
using Microsoft.Extensions.Logging;
using SmartHire.Application.Abstractions;

namespace SmartHire.Infrastructure.Email
{
    public class ConsoleEmailService : IEmailService
    {
        private readonly ILogger<ConsoleEmailService> _logger;
        public ConsoleEmailService(ILogger<ConsoleEmailService> l) => _logger = l;
        public Task SendAsync(string to, string subject, string body)
        {
            _logger.LogInformation(
            "[EMAIL] To: {To} | Subject: {Subject} | Body: {Body}",
            to, subject, body);
            return Task.CompletedTask;
        }
        public Task SendPasswordResetAsync(string to, string resetToken, string resetUrl)
        {
            _logger.LogInformation(
            "[EMAIL - RESET] To: {To} | URL: {Url}?token={Token}",
            to, resetUrl, resetToken);
            return Task.CompletedTask;
        }
    }
}

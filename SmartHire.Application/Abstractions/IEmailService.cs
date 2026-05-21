
namespace SmartHire.Application.Abstractions.IServices;

public interface IEmailService
{
    Task SendAsync(string toEmail, string toName, string subject, string htmlBody);

    // Convenience methods for common scenarios
    Task SendPasswordResetAsync(string toEmail, string toName, string resetToken);
    Task SendWelcomeAsync(string toEmail, string toName);
    Task SendApplicationStatusAsync(
        string toEmail, string toName,
        string jobTitle, string companyName,
        string status, string? extraMessage = null);
}
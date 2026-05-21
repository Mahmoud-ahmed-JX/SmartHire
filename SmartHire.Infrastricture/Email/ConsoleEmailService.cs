// SmartHire.Infrastructure/Email/SmtpEmailService.cs
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;
using MimeKit;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Settings;

namespace SmartHire.Infrastructure.Email;

public class SmtpEmailService : IEmailService
{
    private readonly EmailSettings _settings;
    
    private readonly string _frontendBaseUrl;

    public SmtpEmailService(IOptions<EmailSettings> opts,IConfiguration _confg)
        {
        _settings = opts.Value;
        _frontendBaseUrl = _confg["Frontend:BaseUrl"]!;
    }

    // ── Core send method ─────────────────────────────────────────────────────
    public async Task SendAsync(
        string toEmail, string toName,
        string subject, string htmlBody)
    {
        var message = new MimeMessage();

        message.From.Add(new MailboxAddress(
            _settings.FromName, _settings.FromAddress));

        message.To.Add(new MailboxAddress(toName, toEmail));

        message.Subject = subject;

        message.Body = new BodyBuilder
        {
            HtmlBody = htmlBody
        }.ToMessageBody();

        using var client = new SmtpClient();

        await client.ConnectAsync(
            _settings.Host,
            _settings.Port,
            SecureSocketOptions.StartTls);

        await client.AuthenticateAsync(
            _settings.Username,
            _settings.Password);

        await client.SendAsync(message);
        await client.DisconnectAsync(quit: true);
    }

    // ── Password reset ────────────────────────────────────────────────────────
    public async Task SendPasswordResetAsync(
    string toEmail, string toName, string resetToken)
    {
        var encodedToken = Uri.EscapeDataString(resetToken);
        var encodedEmail = Uri.EscapeDataString(toEmail);
        var resetLink = $"{_frontendBaseUrl}/reset-password" +
                           $"?token={encodedToken}&email={encodedEmail}";

        var subject = "Reset Your SmartHire Password";

        var body = $@"
        <div style='font-family: Arial, sans-serif; 
                    max-width: 600px; margin: 0 auto;'>
            <h2 style='color: #2563eb;'>Reset Your Password</h2>
            <p>Hi {toName},</p>
            <p>We received a request to reset your SmartHire password.</p>
            <p>Click the button below to reset your password. 
               This link expires in <strong>1 hour</strong>.</p>
            <div style='text-align: center; margin: 32px 0;'>
                <a href='{resetLink}'
                   style='background: #2563eb; color: white;
                          padding: 14px 32px; border-radius: 6px;
                          text-decoration: none; font-size: 16px;
                          font-weight: bold; display: inline-block;'>
                    Reset My Password
                </a>
            </div>
            <p style='color: #6b7280; font-size: 13px;'>
                If the button does not work, copy and paste this link 
                into your browser:
            </p>
            <p style='color: #6b7280; font-size: 12px; 
                      word-break: break-all;'>
                {resetLink}
            </p>
            <p style='color: #6b7280; font-size: 13px;'>
                If you did not request a password reset, 
                you can safely ignore this email.
            </p>
            <hr style='border: none; border-top: 1px solid #e5e7eb; 
                       margin: 24px 0;'/>
            <p style='color: #9ca3af; font-size: 12px;'>
                SmartHire — Intelligent Hiring Platform
            </p>
        </div>";

        await SendAsync(toEmail, toName, subject, body);
    }

    // ── Welcome email ─────────────────────────────────────────────────────────
    public async Task SendWelcomeAsync(string toEmail, string toName)
    {
        var subject = "Welcome to SmartHire!";

        var body = $@"
            <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;'>
                <h2 style='color: #2563eb;'>Welcome to SmartHire!</h2>
                <p>Hi {toName},</p>
                <p>Your account has been created successfully.</p>
                <p>You can now:</p>
                <ul>
                    <li>Browse and apply to job opportunities</li>
                    <li>Take skill assessments</li>
                    <li>Track your application progress</li>
                    <li>Improve your readiness score</li>
                </ul>
                <p>Good luck on your journey!</p>
                <hr style='border:none; border-top:1px solid #e5e7eb; margin:24px 0;'/>
                <p style='color:#6b7280; font-size:12px;'>
                    SmartHire — Intelligent Hiring Platform
                </p>
            </div>";

        await SendAsync(toEmail, toName, subject, body);
    }

    // ── Application status email ──────────────────────────────────────────────
    public async Task SendApplicationStatusAsync(
        string toEmail, string toName,
        string jobTitle, string companyName,
        string status, string? extraMessage = null)
    {
        var (subject, color, headline) = status switch
        {
            "Qualified" or "Shortlisted" => (
                $"Great news about your application to {companyName}",
                "#16a34a",
                $"Congratulations! Your application has been {status}."),

            "Rejected" => (
                $"Update on your application to {companyName}",
                "#dc2626",
                "Thank you for your interest. Unfortunately your application was not selected."),

            _ => (
                $"Update on your application to {companyName}",
                "#2563eb",
                $"Your application status has been updated to: {status}.")
        };

        var extra = extraMessage is not null
            ? $"<p>{extraMessage}</p>"
            : string.Empty;

        var body = $@"
            <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;'>
                <h2 style='color: {color};'>{headline}</h2>
                <p>Hi {toName},</p>
                <p>Here is an update regarding your application for 
                   <strong>{jobTitle}</strong> at <strong>{companyName}</strong>.</p>
                <div style='background:#f3f4f6; padding:16px;
                            border-radius:8px; margin:16px 0;
                            border-left: 4px solid {color};'>
                    <strong>Status:</strong> {status}
                </div>
                {extra}
                <p>Log in to SmartHire to view the full details.</p>
                <hr style='border:none; border-top:1px solid #e5e7eb; margin:24px 0;'/>
                <p style='color:#6b7280; font-size:12px;'>
                    SmartHire — Intelligent Hiring Platform
                </p>
            </div>";

        await SendAsync(toEmail, toName, subject, body);
    }
}
// SmartHire.Infrastructure/Auth/GoogleAuthService.cs
using Google.Apis.Auth;
using Microsoft.Extensions.Configuration;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Exceptions;

namespace SmartHire.Infrastructure.Auth;

public class GoogleAuthService : IGoogleAuthService
{
    private readonly string _clientId;

    public GoogleAuthService(IConfiguration config)
    {
        _clientId = config["Google:ClientId"]
            ?? throw new InvalidOperationException(
                "Google:ClientId not configured.");
    }

    public async Task<GoogleUserInfo> ValidateTokenAsync(string idToken)
    {
        try
        {
            var payload = await GoogleJsonWebSignature.ValidateAsync(
                idToken,
                new GoogleJsonWebSignature.ValidationSettings
                {
                    Audience = new[] { _clientId }
                });

            return new GoogleUserInfo(
                Email: payload.Email,
                FullName: payload.Name ?? payload.Email);
        }
        catch
        {
            throw new AppValidationException("Invalid Google token.");
        }
    }
}
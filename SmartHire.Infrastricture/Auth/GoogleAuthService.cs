using System.Text.Json;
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
        _clientId = config["Google:ClientId"]?.Trim() ?? string.Empty;
    }

    public async Task<GoogleUserInfo> ValidateTokenAsync(string idToken)
    {
        if (string.IsNullOrWhiteSpace(_clientId))
            throw new AppValidationException(
                "Google authentication is not configured. Set Google:ClientId to the same OAuth web client ID used by VITE_GOOGLE_CLIENT_ID.");

        ValidateIdTokenPayload(idToken);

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
        catch (InvalidJwtException)
        {
            throw new AppValidationException(
                "Invalid Google ID token. Please sign in with Google again.");
        }
        catch (Exception)
        {
            throw new AppValidationException(
                "Google token validation failed. Please try again.");
        }
    }

    private void ValidateIdTokenPayload(string idToken)
    {
        if (string.IsNullOrWhiteSpace(idToken))
            throw new AppValidationException("Google ID token is required.");

        var parts = idToken.Split('.');
        if (parts.Length != 3)
            throw new AppValidationException(
                "Invalid Google ID token format. Expected a JWT with three parts; do not send a Google access_token as idToken.");

        using var payload = DecodeJwtPayload(parts[1]);
        var root = payload.RootElement;

        if (!root.TryGetProperty("aud", out var audience) ||
            !AudienceMatches(audience, _clientId))
            throw new AppValidationException(
                "Google token client ID mismatch. The frontend VITE_GOOGLE_CLIENT_ID must match backend Google:ClientId.");

        if (!root.TryGetProperty("exp", out var expiry) ||
            !expiry.TryGetInt64(out var expiresAtUnix))
            throw new AppValidationException(
                "Invalid Google ID token. Expiration claim is missing.");

        if (DateTimeOffset.UtcNow.ToUnixTimeSeconds() >= expiresAtUnix)
            throw new AppValidationException(
                "Google ID token has expired. Please sign in with Google again.");
    }

    private static JsonDocument DecodeJwtPayload(string encodedPayload)
    {
        try
        {
            return JsonDocument.Parse(Base64UrlDecode(encodedPayload));
        }
        catch (Exception ex) when (ex is FormatException or JsonException)
        {
            throw new AppValidationException(
                "Invalid Google ID token payload. Please sign in with Google again.");
        }
    }

    private static byte[] Base64UrlDecode(string value)
    {
        var base64 = value.Replace('-', '+').Replace('_', '/');
        base64 += (base64.Length % 4) switch
        {
            2 => "==",
            3 => "=",
            0 => string.Empty,
            _ => throw new FormatException("Invalid base64url length.")
        };

        return Convert.FromBase64String(base64);
    }

    private static bool AudienceMatches(JsonElement audience, string clientId)
    {
        if (audience.ValueKind == JsonValueKind.String)
            return string.Equals(audience.GetString(), clientId, StringComparison.Ordinal);

        if (audience.ValueKind != JsonValueKind.Array)
            return false;

        foreach (var value in audience.EnumerateArray())
        {
            if (value.ValueKind == JsonValueKind.String &&
                string.Equals(value.GetString(), clientId, StringComparison.Ordinal))
                return true;
        }

        return false;
    }
}

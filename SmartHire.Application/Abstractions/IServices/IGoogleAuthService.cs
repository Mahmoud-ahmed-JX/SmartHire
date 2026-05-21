

namespace SmartHire.Application.Abstractions.IServices;

public record GoogleUserInfo(string Email, string FullName);

public interface IGoogleAuthService
{
    Task<GoogleUserInfo> ValidateTokenAsync(string idToken);
}
using Microsoft.AspNetCore.Http;
using SmartHire.Application.Dtos.Auth;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface IAuthService
    {
        Task<AuthResponseDto> RegisterCandidateAsync(RegisterCandidateDto dto, IFormFile? cvFile);
        Task<AuthResponseDto> RegisterCompanyAsync(RegisterCompanyDto dto, IFormFile? logoFile);
        Task<AuthResponseDto> LoginAsync(LoginDto dto);
        
        Task<AuthResponseDto> GoogleLoginAsync(GoogleAuthDto dto);
        Task<AuthResponseDto> RefreshTokenAsync(string rawRefreshToken);
        Task ForgotPasswordAsync(ForgotPasswordDto dto);
        Task ResetPasswordAsync(ResetPasswordDto dto);
        Task ChangePasswordAsync(Guid userId, ChangePasswordDto dto);
        Task LogoutAsync(string rawRefreshToken);
    }
}

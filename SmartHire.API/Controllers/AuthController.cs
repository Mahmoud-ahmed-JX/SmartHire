using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Auth;

namespace SmartHire.API.Controllers
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _auth;
        public AuthController(IAuthService auth) => _auth = auth;
        [HttpPost("register/candidate")]
        [EnableRateLimiting("upload")]
        public async Task<ActionResult<ApiResponse<AuthResponseDto>>> RegisterCandidate(
        [FromForm] RegisterCandidateDto dto, IFormFile? cvFile)
        {
            var result = await _auth.RegisterCandidateAsync(dto, cvFile);
            return StatusCode(201, ApiResponse<AuthResponseDto>.Ok(result, "Candidate registered."
            ));
        }
        [HttpPost("register/company")]
        [EnableRateLimiting("upload")]
        public async Task<ActionResult<ApiResponse<AuthResponseDto>>> RegisterCompany(
[FromForm] RegisterCompanyDto dto, IFormFile? logoFile)
        {
            var result = await _auth.RegisterCompanyAsync(dto, logoFile);
            return StatusCode(201, ApiResponse<AuthResponseDto>.Ok(result, "Company registered."))
            ;
        }
        [HttpPost("login")]
        [EnableRateLimiting("login")]
        public async Task<ActionResult<ApiResponse<AuthResponseDto>>> Login([FromBody] LoginDto dto)
        => Ok(ApiResponse<AuthResponseDto>.Ok(await _auth.LoginAsync(dto)));
        [HttpPost("refresh-token")]
        public async Task<ActionResult<ApiResponse<AuthResponseDto>>> Refresh(
        [FromBody] RefreshTokenDto dto)
        => Ok(ApiResponse<AuthResponseDto>.Ok(await _auth.RefreshTokenAsync(dto.RefreshToken))
        );
        
        [HttpPost("forgot-password")]
        public async Task<ActionResult<ApiResponse<object>>> Forgot(
        [FromBody] ForgotPasswordDto dto)
        {
            var token = await _auth.ForgotPasswordAsync(dto);
            return Ok(ApiResponse<object>.Ok(
    new { resetToken = token },
    token is null
        ? "If the email exists, a reset token has been generated."
        : "DEV ONLY: reset token returned in response."
));
        }

        [HttpPost("reset-password")]
        public async Task<ActionResult<ApiResponse<bool>>> Reset([FromBody] ResetPasswordDto dto)
        {
            await _auth.ResetPasswordAsync(dto);
            return Ok(ApiResponse<bool>.Ok(true, "Password reset successfully."));
        }
        [HttpPost("change-password")]
        [Authorize]
        public async Task<ActionResult<ApiResponse<bool>>> Change(
        [FromBody] ChangePasswordDto dto, [FromServices] ICurrentUser cu)
        {
            await _auth.ChangePasswordAsync(cu.UserId!.Value, dto);
            return Ok(ApiResponse<bool>.Ok(true, "Password changed."));
        }
        [HttpPost("logout")]
        [Authorize]
        public async Task<ActionResult<ApiResponse<bool>>> Logout([FromBody] RefreshTokenDto dto)
        {
            await _auth.LogoutAsync(dto.RefreshToken);
            return Ok(ApiResponse<bool>.Ok(true, "Logged out."));
        }
    }
}

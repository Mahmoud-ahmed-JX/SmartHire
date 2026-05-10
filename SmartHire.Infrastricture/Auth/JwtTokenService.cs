using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Common.Settings;
using SmartHire.Domain.Entities.Identity;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Infrastructure.Auth
{
    public class JwtTokenService : IJwtTokenService
    {
        private readonly JwtSettings _settings;
        public JwtTokenService(IOptions<JwtSettings> opts) => _settings = opts.Value;
        public string GenerateAccessToken(ApplicationUser user, string role,
        Guid? candidateProfileId, Guid? companyId, Guid? hrProfileId)
        {
            var claims = new List<Claim>
{
new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
new(JwtRegisteredClaimNames.Email, user.Email!),
new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
new(ClaimTypes.Role, role),
};
            if (candidateProfileId.HasValue)
                claims.Add(new("candidateProfileId", candidateProfileId.Value.ToString()));
            if (companyId.HasValue)
                claims.Add(new("companyId", companyId.Value.ToString()));
            if (hrProfileId.HasValue)
                claims.Add(new("hrProfileId", hrProfileId.Value.ToString()));
            var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_settings.SecretKey));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
            
            var token = new JwtSecurityToken(
            issuer: _settings.Issuer,
            audience: _settings.Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(_settings.AccessTokenExpiryMinutes),
            signingCredentials: creds);
            return new JwtSecurityTokenHandler().WriteToken(token);
        }
        public string GenerateRefreshToken()
        {
            var bytes = new byte[64];
            RandomNumberGenerator.Fill(bytes);
            return Convert.ToBase64String(bytes);
        }
        public string HashToken(string rawToken)
        {
            var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(rawToken));
            return Convert.ToBase64String(bytes);
        }
    }
}

using SmartHire.Application.Abstractions;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace SmartHire.API.Authorization
{
    public class CurrentUser : ICurrentUser
    {
        private readonly IHttpContextAccessor _http;
        public CurrentUser(IHttpContextAccessor http) => _http = http;
        private ClaimsPrincipal? P => _http.HttpContext?.User;
        public Guid? UserId =>
            Parse(JwtRegisteredClaimNames.Sub) ??
            Parse(ClaimTypes.NameIdentifier);
        public string? Email => P?.FindFirstValue(JwtRegisteredClaimNames.Email);
        public string? Role => P?.FindFirstValue(ClaimTypes.Role);
        public Guid? CandidateProfileId => Parse("candidateProfileId");
        public Guid? CompanyId => Parse("companyId");
        public Guid? HRProfileId => Parse("hrProfileId");
        public bool IsAuthenticated => P?.Identity?.IsAuthenticated ?? false;
        public bool IsInRole(string role) => P?.IsInRole(role) ?? false;
        private Guid? Parse(string claim)
        {
            var v = P?.FindFirstValue(claim);
            return v is not null && Guid.TryParse(v, out var g) ? g : null;
        }
    }
}

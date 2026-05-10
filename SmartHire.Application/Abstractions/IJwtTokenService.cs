using SmartHire.Domain.Entities.Identity;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions
{
    public interface IJwtTokenService
    {
        string GenerateAccessToken(ApplicationUser user, string role,
        Guid? candidateProfileId, Guid? companyId, Guid? hrProfileId);
        string GenerateRefreshToken();
        string HashToken(string rawToken);
    }
}

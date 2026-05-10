using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Auth
{
    public record RegisterCandidateDto(
        string FullName,
        string Email,
        string Password,
        string ConfirmPassword,
        string? SkillLevel,
        List<string>? Skills,
        string? GitHubUrl,
        string? PortfolioUrl
        // CV file handled as IFormFile separately in controller
        );
}

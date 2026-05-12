using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Candidates
{
    public record UpdateCandidateProfileDto(
        string FirstName,
        string LastName,
        string? Phone,
        string? Location,
        string? ProfessionalSummary,
        string? SkillLevel,
        string? GitHubUrl,
        string? PortfolioUrl
);
}

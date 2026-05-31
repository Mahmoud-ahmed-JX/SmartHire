using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Candidates
{

    public record CandidateProfileDto
    {
        public Guid Id { get; init; }

        public string FirstName { get; init; } = string.Empty;

        public string LastName { get; init; } = string.Empty;

        public string Email { get; init; } = string.Empty;

        public string? Phone { get; init; }

        public string? Location { get; init; }

        public string? ProfessionalSummary { get; init; }

        public string? SkillLevel { get; init; }

        public string? GitHubUrl { get; init; }

        public string? PortfolioUrl { get; init; }

        public List<CandidateSkillDto> Skills { get; init; } = new();

        public List<CandidateExperienceDto> Experiences { get; init; } = new();

        public List<CandidateEducationDto> Educations { get; init; } = new();
    }


}

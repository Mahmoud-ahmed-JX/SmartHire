using System;

namespace SmartHire.Application.Dtos.Candidates
{
    public record CandidateExperienceDto(
        Guid Id,
        string Company,
        string Position,
        DateTime StartDate,
        DateTime? EndDate,
        string? Description
    );

    public record AddCandidateExperienceDto(
        string Company,
        string Position,
        DateTime StartDate,
        DateTime? EndDate,
        string? Description
    );
}

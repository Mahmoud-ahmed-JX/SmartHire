using System;

namespace SmartHire.Application.Dtos.Candidates
{
    public record CandidateEducationDto(
        Guid Id,
        string Institution,
        string Degree,
        string? FieldOfStudy,
        DateTime StartDate,
        DateTime? EndDate,
        string? Description
    );

    public record AddCandidateEducationDto(
        string Institution,
        string Degree,
        string? FieldOfStudy,
        DateTime StartDate,
        DateTime? EndDate,
        string? Description
    );
}

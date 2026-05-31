namespace SmartHire.Application.Dtos.Analytics;

public record HiringFunnelDto(
    int Applied,
    int AssessmentStarted,
    int AssessmentCompleted,
    int Passed,
    int Shortlisted,
    int Hired);

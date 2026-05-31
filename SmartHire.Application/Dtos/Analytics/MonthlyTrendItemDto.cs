namespace SmartHire.Application.Dtos.Analytics;

public record MonthlyTrendItemDto(
    string Month,
    int Applications,
    int Assessed,
    int Qualified,
    int Hired);

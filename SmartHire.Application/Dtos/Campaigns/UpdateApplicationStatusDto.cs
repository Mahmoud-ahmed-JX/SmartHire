using SmartHire.Domain.Enums;

namespace SmartHire.Application.Dtos.Campaigns
{
    public record UpdateApplicationStatusDto(
        ApplicationStatus Status,
        string? Reason
    );
}

using System;

namespace SmartHire.Application.Dtos.Campaigns
{
    // Used by MyApplications.tsx to render the per-application status timeline.
    public record ApplicationTimelineEventDto(
        string Title,
        string Description,
        DateTime Timestamp,
        string Type             // "info" | "success" | "warning" | "error"
    );
}

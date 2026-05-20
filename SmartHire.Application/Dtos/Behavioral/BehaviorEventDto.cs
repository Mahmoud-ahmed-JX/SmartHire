using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Behavioral
{
    public record BehaviorEventDto(
    BehaviorEventType EventType,
    Guid? QuestionId,
    string? MetadataJson,
    DateTime OccurredAt,
    SeverityLevel Severity
);
}

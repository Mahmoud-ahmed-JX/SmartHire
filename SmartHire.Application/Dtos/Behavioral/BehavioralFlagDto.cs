using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Behavioral
{
    public record BehavioralFlagDto(
    Guid Id,
    Guid AttemptId,
    Guid CandidateProfileId,
    string CandidateFullName,
    string FlagType,
    SeverityLevel Severity,
    string Description,
    bool IsResolved,
    DateTime CreatedAt
);
}

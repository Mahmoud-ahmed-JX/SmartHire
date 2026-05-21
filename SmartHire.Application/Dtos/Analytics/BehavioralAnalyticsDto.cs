using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Analytics
{
    public record BehavioralAnalyticsDto(
    int TotalFlags,
    decimal FlagRate,
    int HighSeverityFlags,
    int MediumSeverityFlags,
    int LowSeverityFlags
);
}

using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Analytics
{
    public record SectionAnalyticsDto(
    string SectionName,
    SectionType SectionType,
    decimal AveragePercentage,
    int TotalResponses
);
}

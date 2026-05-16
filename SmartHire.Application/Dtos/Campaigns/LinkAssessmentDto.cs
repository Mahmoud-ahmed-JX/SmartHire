using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Campaigns
{
    public record LinkAssessmentDto(
        Guid AssessmentId,
        DateTime StartDateTime,
        DateTime EndDateTime,
        int AttemptsAllowed
);
}

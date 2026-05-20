using SmartHire.Application.Dtos.Behavioral;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface IBehaviorEventService
    {
        Task RecordAsync(Guid attemptId, BehaviorEventDto dto, Guid candidateId);
    }
}

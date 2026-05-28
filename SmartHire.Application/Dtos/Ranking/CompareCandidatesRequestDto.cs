using System;
using System.Collections.Generic;

namespace SmartHire.Application.Dtos.Ranking
{
    public record CompareCandidatesRequestDto(List<Guid> CandidateIds);
}

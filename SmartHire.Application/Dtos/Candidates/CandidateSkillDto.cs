using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Candidates
{
    public record CandidateSkillDto(Guid Id, string SkillName, string? Level);
}

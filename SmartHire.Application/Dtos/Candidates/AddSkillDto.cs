using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Candidates
{
    public record AddSkillDto(string SkillName, string? Level);
}

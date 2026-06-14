using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Auth
{
    public record GoogleAuthDto(
        string IdToken,
        string? Role,
        string? CompanyName,
        string? Industry,
        string? CompanySize,
        string? Website,
        string? Description
    );
}

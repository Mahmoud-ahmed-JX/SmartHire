using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Companies
{
    public record CompanyProfileDto(
        Guid Id,
        string Name,
        string Industry,
        string CompanySize,
        string? Website,
        string? Description,
        string? LogoUrl,
        string? ContactEmail,
        string? Address
);
}

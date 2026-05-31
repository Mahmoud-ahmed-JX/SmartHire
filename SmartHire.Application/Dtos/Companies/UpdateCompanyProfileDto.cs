using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Companies
{
    public record UpdateCompanyProfileDto(
    string Name,
    string Industry,
    string CompanySize,
    string? Website,
    string? Description,
    string? ContactEmail,
    string? Address
);
}

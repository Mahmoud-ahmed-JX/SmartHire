using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Auth
{
    public record RegisterCompanyDto(
        string FullName,
        string Email,
        string Password,
        string ConfirmPassword,
        string CompanyName,
        string Industry,
        string CompanySize,
        string? Website,
        string? Description
        // Logo file handled as IFormFile separately
        );
}

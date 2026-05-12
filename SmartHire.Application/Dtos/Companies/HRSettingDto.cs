using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Companies
{
    public record HRSettingDto(
        string DefaultLanguage,
        string DefaultTimeZone,
        string? EmailFromName,
        string? BrandingPrimaryColor
);
}

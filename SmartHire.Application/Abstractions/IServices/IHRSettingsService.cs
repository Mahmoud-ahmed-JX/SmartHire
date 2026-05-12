using SmartHire.Application.Dtos.Companies;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface IHRSettingsService
    {
        Task<HRSettingDto> GetAsync(Guid companyId);
        Task UpdateAsync(Guid companyId, UpdateHRSettingDto dto);
    }
}

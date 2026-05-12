using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Dtos.Companies;
using SmartHire.Domain.Entities.Companies;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Services.Companie
{
    public class HRSettingsService : IHRSettingsService
    {
        private readonly IUnitOfWork _uow;
        public HRSettingsService(IUnitOfWork uow) => _uow = uow;
        public async Task<HRSettingDto> GetAsync(Guid companyId)
        {
            var s = await _uow.CompanySettings.Query()
            .FirstOrDefaultAsync(x => x.CompanyId == companyId)
            ?? new CompanySetting { CompanyId = companyId };
            return new HRSettingDto(
            s.DefaultLanguage, s.DefaultTimeZone,
            s.EmailFromName, s.BrandingPrimaryColor);
        }
        public async Task UpdateAsync(Guid companyId, UpdateHRSettingDto dto)
        {
            var s = await _uow.CompanySettings.Query(track: true)
            .FirstOrDefaultAsync(x => x.CompanyId == companyId);
            if (s is null)
            {
                s = new CompanySetting { CompanyId = companyId };
                await _uow.CompanySettings.AddAsync(s);
            }
            s.DefaultLanguage = dto.DefaultLanguage;
            s.DefaultTimeZone = dto.DefaultTimeZone;
            s.EmailFromName = dto.EmailFromName;
            s.BrandingPrimaryColor = dto.BrandingPrimaryColor;
            await _uow.SaveChangesAsync();
        }
    }
}

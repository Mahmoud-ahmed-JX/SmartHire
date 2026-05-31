using Microsoft.AspNetCore.Http;
using SmartHire.Application.Dtos.Companies;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface ICompanyService
    {
        Task<CompanyProfileDto> GetProfileAsync(Guid companyId);
        Task<CompanyProfileDto> UpdateProfileAsync(Guid companyId,
        UpdateCompanyProfileDto dto);
        Task<CompanyProfileDto> UploadLogoAsync(Guid companyId,
        Guid userId, IFormFile file);
        Task<DashboardDto> GetDashboardAsync(Guid companyId);
        Task<List<SmartHire.Application.Dtos.Campaigns.RecentApplicantDto>> GetRecentApplicantsAsync(
            Guid companyId, int limit = 5);
    }
}

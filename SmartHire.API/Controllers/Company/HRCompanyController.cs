using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Campaigns;
using SmartHire.Application.Dtos.Companies;

namespace SmartHire.API.Controllers.Company
{
    [ApiController]
    [Route("api/hr")]
    [Authorize(Policy = "RequireHR")]
    public class HRCompanyController : ControllerBase
    {
        private readonly ICompanyService _company;
        private readonly ICurrentUser _cu;
        public HRCompanyController(ICompanyService company, ICurrentUser cu)
        => (_company, _cu) = (company, cu);
        
        [HttpGet("company")]
        public async Task<ActionResult<ApiResponse<CompanyProfileDto>>> Get()
        => Ok(ApiResponse<CompanyProfileDto>.Ok(
        await _company.GetProfileAsync(_cu.CompanyId!.Value)));
        
        [HttpPut("company")]
        public async Task<ActionResult<ApiResponse<CompanyProfileDto>>> Update(
        [FromBody] UpdateCompanyProfileDto dto)
        => Ok(ApiResponse<CompanyProfileDto>.Ok(
        await _company.UpdateProfileAsync(
        _cu.CompanyId!.Value, dto)));
        
        [HttpPost("company/logo")]
        public async Task<ActionResult<ApiResponse<CompanyProfileDto>>> UploadLogo(
        IFormFile file)
        => Ok(ApiResponse<CompanyProfileDto>.Ok(
        await _company.UploadLogoAsync(
        _cu.CompanyId!.Value, _cu.UserId!.Value, file)));
        
        [HttpGet("dashboard")]
        public async Task<ActionResult<ApiResponse<DashboardDto>>> Dashboard()
        => Ok(ApiResponse<DashboardDto>.Ok(
        await _company.GetDashboardAsync(_cu.CompanyId!.Value)));

        // GET /api/hr/recent-applicants?limit=5
        [HttpGet("recent-applicants")]
        public async Task<ActionResult<ApiResponse<List<RecentApplicantDto>>>> RecentApplicants(
            [FromQuery] int limit = 5)
        => Ok(ApiResponse<List<RecentApplicantDto>>.Ok(
            await _company.GetRecentApplicantsAsync(_cu.CompanyId!.Value, limit)));
    }
}

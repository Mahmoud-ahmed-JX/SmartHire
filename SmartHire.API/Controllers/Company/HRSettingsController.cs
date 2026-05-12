using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Companies;

namespace SmartHire.API.Controllers.Company
{
    
        [ApiController]
        [Route("api/hr/settings")]
        [Authorize(Policy = "RequireHR")]
        public class HRSettingsController : ControllerBase
        {
            private readonly IHRSettingsService _svc;
            private readonly ICurrentUser _cu;
            public HRSettingsController(IHRSettingsService svc, ICurrentUser cu)
            => (_svc, _cu) = (svc, cu);

            [HttpGet]
            public async Task<ActionResult<ApiResponse<HRSettingDto>>> Get()
            => Ok(ApiResponse<HRSettingDto>.Ok(
            await _svc.GetAsync(_cu.CompanyId!.Value)));

            [HttpPut]
            public async Task<ActionResult<ApiResponse<bool>>> Update(
            [FromBody] UpdateHRSettingDto dto)
            {
                await _svc.UpdateAsync(_cu.CompanyId!.Value, dto);
                return Ok(ApiResponse<bool>.Ok(true));
            }
        }
    }



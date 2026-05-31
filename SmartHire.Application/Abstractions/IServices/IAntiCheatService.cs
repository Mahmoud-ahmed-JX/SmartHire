// SmartHire.Application/Abstractions/IServices/IAntiCheatService.cs
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Behavioral;

namespace SmartHire.Application.Abstractions.IServices;

public interface IAntiCheatService
{
    Task<AntiCheatConfigDto> GetCompanyConfigAsync(Guid companyId);
    Task<AntiCheatConfigDto> UpsertAsync(Guid companyId, AntiCheatConfigDto dto);
    Task<PagedResult<BehavioralFlagDto>> GetFlagsAsync(Guid campaignId, Guid companyId, int page, int size);
    Task<PagedResult<BehavioralFlagSummaryDto>> GetFlagSummariesAsync(Guid campaignId, Guid companyId, int page, int size);
    Task<List<BehaviorEventDto>> GetEventsAsync(Guid attemptId, Guid companyId);
    Task ResolveFlagAsync(Guid flagId, Guid hrId, Guid companyId);
    Task<int> ResolveAttemptFlagsAsync(Guid attemptId, Guid hrId, Guid companyId);
}
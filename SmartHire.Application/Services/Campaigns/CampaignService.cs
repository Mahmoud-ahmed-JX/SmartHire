using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Campaigns;
using SmartHire.Domain.Entities.Hiring;
using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Services.Campaigns
{
    public class CampaignService : ICampaignService
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;
        private readonly ICurrentUser _cu;
        private readonly INotificationService _notify;
        public CampaignService(IUnitOfWork uow, IMapper m, ICurrentUser cu,
        INotificationService notify)
        => (_uow, _mapper, _cu, _notify) = (uow, m, cu, notify);

        /// <summary>
        /// this function should do the following:
        /// 1. Retrieve a paginated list of campaigns for the current company.
        /// 2. Apply search and filter criteria based on the provided query parameters.
        /// </summary>
        /// <param name="q"></param>
        /// <returns></returns>
        public async Task<PagedResult<CampaignListDto>> GetAsync(CampaignQueryDto q)
        {
            var query = _uow.Campaigns.Query()
            .Where(c => c.CompanyId == _cu.CompanyId)
            .Include(c => c.Company)
            .AsQueryable();
            if (!string.IsNullOrWhiteSpace(q.Search))
                query = query.Where(c => c.Title.Contains(q.Search) ||
                c.Description.Contains(q.Search));
            if (q.WorkMode.HasValue) query = query.Where(c => c.WorkMode == q.WorkMode);
            if (q.EmploymentType.HasValue) query = query.Where(c => c.EmploymentType == q.EmploymentType);
            var total = await query.CountAsync();
            var items = await query
            .OrderByDescending(c => c.CreatedAt)
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .ToListAsync();
            return PagedResult<CampaignListDto>.Create(
            _mapper.Map<List<CampaignListDto>>(items), total, q.Page, q.PageSize);
        }
        
        public async Task<CampaignDetailDto> GetByIdAsync(Guid id)
        {
            var entity = await _uow.Campaigns.Query()
            .Where(c => c.Id == id && c.CompanyId == _cu.CompanyId)
            .Include(c => c.Company)
            .Include(c => c.Skills)
            .FirstOrDefaultAsync()
            ?? throw new NotFoundException("Campaign", id);
            return _mapper.Map<CampaignDetailDto>(entity);
        }
        // The CreateAsync function should perform the following steps:
        // 1. Map the incoming CreateCampaignDto to a new HiringCampaign entity.
        // 2. Set the CompanyId and CreatedByHRId properties of the entity based on the current user's context.
        // 3. Set the initial status of the campaign to Draft.

        public async Task<CampaignDetailDto> CreateAsync(CreateCampaignDto dto)
        {
            var campaign = _mapper.Map<HiringCampaign>(dto);
            campaign.CompanyId = _cu.CompanyId!.Value;
            campaign.CreatedByHRId = _cu.HRProfileId!.Value;
            campaign.Status = CampaignStatus.Draft;
            foreach (var s in dto.RequiredSkills)
                campaign.Skills.Add(new CampaignSkill { SkillName = s, IsRequired = true });
            foreach (var s in dto.PreferredSkills)
                campaign.Skills.Add(new CampaignSkill { SkillName = s, IsRequired = false });
            await _uow.Campaigns.AddAsync(campaign);
            await _uow.SaveChangesAsync();
            return await GetByIdAsync(campaign.Id);
        }

        // The UpdateAsync function should perform the following steps:
        // 1. Retrieve the existing HiringCampaign entity based on the provided id and ensure it belongs to the current company.
        // 2. Map the incoming UpdateCampaignDto to the existing entity, updating its properties accordingly.

        public async Task<CampaignDetailDto> UpdateAsync(Guid id, UpdateCampaignDto dto)
        {
            var entity = await GetEntityAsync(id);
            _mapper.Map(dto, entity);
            // Replace skills
            var old = _uow.CampaignSkills.Query(track: true)
            .Where(s => s.CampaignId == id);
            await old.ExecuteDeleteAsync();
            foreach (var s in dto.RequiredSkills)
                await _uow.CampaignSkills.AddAsync(
                new CampaignSkill { CampaignId = id, SkillName = s, IsRequired = true });
            foreach (var s in dto.PreferredSkills)
                await _uow.CampaignSkills.AddAsync(
                new CampaignSkill { CampaignId = id, SkillName = s, IsRequired = false });
            await _uow.SaveChangesAsync();
            return await GetByIdAsync(id);
        }
        

        public async Task<bool> PublishAsync(Guid id)
        {
            var entity = await GetEntityAsync(id);
            if (entity.Status != CampaignStatus.Draft)
                throw new ConflictException("Only Draft campaigns can be published.");
            var hasSkills = await _uow.CampaignSkills.Query()
            .AnyAsync(s => s.CampaignId == id && s.IsRequired);
            if (entity.EnableAutomaticFiltering && !hasSkills)
                throw new AppValidationException(
                "Required skills cannot be empty when automatic filtering is enabled.");
            entity.Status = CampaignStatus.Published;
            await _uow.SaveChangesAsync();
            return true;
        }

        public async Task<bool> CloseAsync(Guid id)
        {
            var entity = await GetEntityAsync(id);
            if (entity.Status != CampaignStatus.Published)
                throw new ConflictException("Only Published campaigns can be closed.");
            entity.Status = CampaignStatus.Closed;

            // Notify candidates whose assessment is still pending — the window has closed
            var pendingApplicants = await _uow.Applications.Query()
                .Where(a => a.CampaignId == id && a.Status == ApplicationStatus.AssessmentPending)
                .Include(a => a.CandidateProfile)
                .ToListAsync();

            foreach (var app in pendingApplicants)
            {
                await _notify.CreateAsync(app.CandidateProfile.UserId,
                    "Campaign Closed",
                    $"The campaign \"{entity.Title}\" has been closed. Your pending assessment is no longer available.",
                    NotificationType.ApplicationStatusChanged,
                    app.Id);
            }

            await _uow.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteAsync(Guid id)
        {
            var entity = await GetEntityAsync(id);
            if (entity.Status != CampaignStatus.Draft)
                throw new ConflictException("Only Draft campaigns can be deleted.");
            entity.IsDeleted = true;
            entity.DeletedAt = DateTime.UtcNow;
            await _uow.SaveChangesAsync();
            return true;
        }

        /// <summary>
        ///   This function should perform the following steps:
        ///   1. Retrieve a paginated list of applicants for the specified campaign.
        ///   2. Apply pagination based on the provided page and size parameters.
        /// </summary>
        /// <param name="campaignId"></param>
        /// <param name="page"></param>
        /// <param name="size"></param>
        /// <returns></returns>
        public async Task<PagedResult<ApplicantDto>> GetApplicantsAsync(
        Guid campaignId, int page, int size)
        {
            await GetEntityAsync(campaignId); // ownership check
            var query = _uow.Applications.Query()
            .Where(a => a.CampaignId == campaignId)
            .Include(a => a.CandidateProfile).ThenInclude(p => p.User)
            .Include(a => a.RankingResult);
            var total = await query.CountAsync();
            var items = await query
            .OrderByDescending(a => a.SubmittedAt)
            .Skip((page - 1) * size).Take(size)
            .Select(a => new ApplicantDto(
            a.Id, a.CandidateProfileId,
            a.CandidateProfile.FirstName + " " + a.CandidateProfile.LastName,
            a.CandidateProfile.User.Email!,
            a.Status, a.SubmittedAt,
            a.RankingResult != null ? a.RankingResult.OverallScore : null,
            a.RankingResult != null ? a.RankingResult.FinalRank : null))
            .ToListAsync();
            return PagedResult<ApplicantDto>.Create(items, total, page, size);
        }

        
        private async Task<HiringCampaign> GetEntityAsync(Guid id)
        {
            return await _uow.Campaigns.Query(track: true)
            .Where(c => c.Id == id && c.CompanyId == _cu.CompanyId)
            .FirstOrDefaultAsync()
            ?? throw new NotFoundException("Campaign", id);
        }
    }
}

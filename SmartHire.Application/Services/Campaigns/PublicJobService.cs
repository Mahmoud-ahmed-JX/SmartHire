using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Campaigns;
using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Services.Campaigns
{
    /// <summary>
    /// Service for managing public job campaigns.
    /// </summary>
    public class PublicJobService : IPublicJobService
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;
        private readonly ICurrentUser _cu;
        public PublicJobService(IUnitOfWork uow, IMapper m, ICurrentUser cu)
        => (_uow, _mapper, _cu) = (uow, m, cu);
        
        public async Task<PagedResult<CampaignListDto>> BrowseAsync(CampaignQueryDto q)
        {
            var query = _uow.Campaigns.Query()
            .Where(c => c.Status == CampaignStatus.Published &&
            c.ApplicationDeadline > DateTime.UtcNow)
            .Include(c => c.Company)
            .Include(c => c.Applications).AsQueryable();
            if (!string.IsNullOrWhiteSpace(q.Search))
                query = query.Where(c => c.Title.Contains(q.Search) ||
                c.Description.Contains(q.Search));
            if (q.WorkMode.HasValue) query = query.Where(c => c.WorkMode == q.WorkMode);
            if (q.EmploymentType.HasValue)
                query = query.Where(c => c.EmploymentType == q.EmploymentType);
            if (!string.IsNullOrWhiteSpace(q.Location))
                query = query.Where(c => c.Location != null && c.Location.Contains(q.Location));
            var total = await query.CountAsync();
            var items = await query
            .OrderByDescending(c => c.CreatedAt)
            .Skip((q.Page - 1) * q.PageSize).Take(q.PageSize).ToListAsync();
            return PagedResult<CampaignListDto>.Create(
            _mapper.Map<List<CampaignListDto>>(items), total, q.Page, q.PageSize);
        }
        
        public async Task<CampaignDetailDto> GetByIdAsync(Guid id)
        {
            var c = await _uow.Campaigns.Query()
            .Where(x => x.Id == id && x.Status == CampaignStatus.Published)
            .Include(x => x.Company).Include(x => x.Skills)
            .Include(x => x.LinkedAssessments).ThenInclude(la => la.Assessment)
            .Include(x => x.Applications)
            .FirstOrDefaultAsync()
            ?? throw new NotFoundException("Campaign", id);
            return _mapper.Map<CampaignDetailDto>(c);
        }
        // The GetRecommendedAsync function should perform the following steps:
        // 1. Retrieve the candidate's skills from the database.
        // 2. Query the published campaigns that are still open for applications.
        // 3. For each campaign, calculate a relevance score based on how many required skills match the candidate's skills.

        public async Task<List<CampaignListDto>> GetRecommendedAsync(Guid candidateId)
        {
            var mySkills = await _uow.CandidateSkills.Query()
            .Where(s => s.CandidateProfileId == candidateId)
            .Select(s => s.SkillName.ToLower()).ToListAsync();
            var campaigns = await _uow.Campaigns.Query()
            .Where(c => c.Status == CampaignStatus.Published &&
            c.ApplicationDeadline > DateTime.UtcNow)
            .Include(c => c.Company).Include(c => c.Skills)
            .Include(c => c.Applications)
            .ToListAsync();
            return campaigns
            .Select(c => new
            {
                Campaign = c,
                Score = c.Skills.Count(s => s.IsRequired &&
    mySkills.Contains(s.SkillName.ToLower()))
            })
            .Where(x => x.Score > 0)
            .OrderByDescending(x => x.Score)
            .Take(10)
            .Select(x => _mapper.Map<CampaignListDto>(x.Campaign))
            .ToList();
        }
    }
}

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
                .Select(c => new CampaignListDto(
                    c.Id,
                    c.Title,
                    c.Company.Name,
                    c.EmploymentType,
                    c.WorkMode,
                    c.Location,
                    c.SalaryMin,
                    c.SalaryMax,
                    c.Status,
                    c.ApplicationDeadline,
                    c.NumberOfPositions,
                    c.Department,
                    c.CreatedAt,
                    c.Applications.Count,
                    c.Applications.Count(a =>
                        a.Status == ApplicationStatus.Qualified ||
                        a.Status == ApplicationStatus.Shortlisted ||
                        a.Status == ApplicationStatus.Hired)
                ))
                .ToListAsync();
            return PagedResult<CampaignListDto>.Create(items, total, q.Page, q.PageSize);
        }
        
        public async Task<CampaignDetailDto> GetByIdAsync(Guid id)
        {
            var entity = await _uow.Campaigns.Query()
            .Where(c => c.Id == id && c.CompanyId == _cu.CompanyId)
            .Include(c => c.Company)
            .Include(c => c.Skills)
            .Include(c => c.LinkedAssessments).ThenInclude(la => la.Assessment)
            .Include(c => c.Applications)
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
            .Include(a => a.CandidateProfile.Experience)
            .Include(a => a.RankingResult);
            var total = await query.CountAsync();
            var rows = await query
                .OrderByDescending(a => a.SubmittedAt)
                .Skip((page - 1) * size).Take(size)
                .Select(a => new
                {
                    a.Id,
                    a.CandidateProfileId,
                    FirstName = a.CandidateProfile.FirstName,
                    LastName = a.CandidateProfile.LastName,
                    Email = a.CandidateProfile.User.Email!,
                    a.Status,
                    a.SubmittedAt,
                    OverallScore = a.RankingResult != null ? a.RankingResult.OverallScore : (decimal?)null,
                    TechnicalScore = a.RankingResult != null ? a.RankingResult.TechnicalScore : (decimal?)null,
                    SoftSkillsScore = a.RankingResult != null ? a.RankingResult.SoftSkillsScore : (decimal?)null,
                    FinalRank = a.RankingResult != null ? a.RankingResult.FinalRank : (int?)null,
                    Experiences = a.CandidateProfile.Experience
                        .Select(e => new { e.StartDate, e.EndDate })
                        .ToList()
                })
                .ToListAsync();

            var nowUtc = DateTime.UtcNow;
            var items = rows.Select(r => new ApplicantDto(
                r.Id,
                r.CandidateProfileId,
                r.FirstName + " " + r.LastName,
                r.Email,
                r.Status,
                r.SubmittedAt,
                r.OverallScore,
                r.TechnicalScore,
                r.SoftSkillsScore,
                r.Experiences.Count == 0
                    ? (int?)null
                    : (int?)Math.Max(0, (int)Math.Round(r.Experiences.Sum(e =>
                        ((e.EndDate ?? nowUtc) - e.StartDate).TotalDays / 365.0))),
                r.FinalRank
            )).ToList();
            return PagedResult<ApplicantDto>.Create(items, total, page, size);
        }

        
        private async Task<HiringCampaign> GetEntityAsync(Guid id)
        {
            return await _uow.Campaigns.Query(track: true)
            .Where(c => c.Id == id && c.CompanyId == _cu.CompanyId)
            .FirstOrDefaultAsync()
            ?? throw new NotFoundException("Campaign", id);
        }

        public async Task<ApplicantProfileDto> GetApplicantProfileAsync(
            Guid campaignId, Guid applicationId)
        {
            await GetEntityAsync(campaignId); // ownership check

            var app = await _uow.Applications.Query()
                .Where(a => a.Id == applicationId && a.CampaignId == campaignId)
                .Include(a => a.CandidateProfile).ThenInclude(p => p.User)
                .Include(a => a.CandidateProfile.Skills)
                .Include(a => a.CandidateProfile.Experience)
                .Include(a => a.CandidateProfile.Education)
                .Include(a => a.CandidateProfile.Documents).ThenInclude(d => d.StoredFile)
                .Include(a => a.RankingResult)
                .Include(a => a.Attempts).ThenInclude(at => at.SectionResults).ThenInclude(sr => sr.Section)
                .FirstOrDefaultAsync()
                ?? throw new NotFoundException("Application", applicationId);

            var realAttempt = app.Attempts
                .Where(at => at.Mode == AttemptMode.Real)
                .OrderByDescending(at => at.StartedAt)
                .FirstOrDefault();

            var sectionResults = realAttempt?.SectionResults
                .Select(sr => new ApplicantSectionResultDto(
                    sr.Section.Name,
                    Math.Round(sr.Score, 2),
                    Math.Round(sr.MaxScore, 2),
                    Math.Round(sr.Percentage, 2)))
                .ToList() ?? new List<ApplicantSectionResultDto>();

            ApplicantBehavioralStatsDto? bstats = null;
            if (realAttempt != null)
            {
                int? timeSpent = realAttempt.SubmittedAt.HasValue
                    ? (int)Math.Round((realAttempt.SubmittedAt.Value - realAttempt.StartedAt).TotalMinutes)
                    : (int?)null;
                bstats = new ApplicantBehavioralStatsDto(
                    timeSpent,
                    null, // AnswerChanges - tracked via behavior events, omitted for now
                    realAttempt.TabSwitchCount,
                    realAttempt.FocusLossCount,
                    realAttempt.IntegrityStatus.ToString());
            }

            var experiences = app.CandidateProfile.Experience
                .OrderByDescending(e => e.StartDate)
                .Select(e => new ApplicantExperienceDto(
                    e.Position,
                    e.Company,
                    FormatPeriod(e.StartDate, e.EndDate)))
                .ToList();

            var educations = app.CandidateProfile.Education
                .OrderByDescending(e => e.StartDate)
                .Select(e => new ApplicantEducationDto(
                    e.Degree + (string.IsNullOrWhiteSpace(e.FieldOfStudy) ? "" : $" in {e.FieldOfStudy}"),
                    e.Institution,
                    FormatPeriod(e.StartDate, e.EndDate)))
                .ToList();

            var documents = app.CandidateProfile.Documents
                .Where(d => !d.IsDeleted)
                .OrderByDescending(d => d.UploadedAt)
                .Select(d => new ApplicantDocumentDto(
                    d.Id,
                    d.StoredFile.OriginalFileName,
                    "/api/files/" + d.StoredFileId))
                .ToList();

            var skills = app.CandidateProfile.Skills
                .Select(s => new SmartHire.Application.Dtos.Candidates.CandidateSkillDto(
                    s.Id, s.SkillName, s.Level))
                .ToList();

            return new ApplicantProfileDto(
                Id: app.Id,
                CandidateId: app.CandidateProfileId,
                CandidateName: app.CandidateProfile.FirstName + " " + app.CandidateProfile.LastName,
                Email: app.CandidateProfile.User.Email ?? string.Empty,
                Phone: app.CandidateProfile.Phone,
                Location: app.CandidateProfile.Location,
                AppliedAt: app.SubmittedAt,
                Status: app.Status,
                OverallScore: app.RankingResult?.OverallScore,
                TechnicalScore: app.RankingResult?.TechnicalScore,
                SoftSkillsScore: app.RankingResult?.SoftSkillsScore,
                ProfessionalSummary: app.CandidateProfile.ProfessionalSummary,
                Skills: skills,
                Experiences: experiences,
                Educations: educations,
                Documents: documents,
                SectionResults: sectionResults,
                BehavioralStats: bstats
            );
        }

        private static string FormatPeriod(DateTime start, DateTime? end)
        {
            string s = start.ToString("MMM yyyy");
            string e = end.HasValue ? end.Value.ToString("MMM yyyy") : "Present";
            return $"{s} – {e}";
        }
    }
}

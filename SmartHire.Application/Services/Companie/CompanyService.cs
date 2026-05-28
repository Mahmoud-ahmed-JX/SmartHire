using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Companies;
using SmartHire.Domain.Entities.Files;
using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Services.Companie
{
    public class CompanyService : ICompanyService
    {
        private readonly IUnitOfWork _uow;
        private readonly IFileStorageService _files;
        private readonly ICurrentUser _cu;
        public CompanyService(IUnitOfWork uow,
        IFileStorageService files, ICurrentUser cu)
        => (_uow, _files, _cu) = (uow, files, cu);
        public async Task<CompanyProfileDto> GetProfileAsync(Guid companyId)
        {
            var c = await _uow.Companies.Query()
            .Include(x => x.Logo)
            .FirstOrDefaultAsync(x => x.Id == companyId)
            ?? throw new NotFoundException("Company", companyId);
            return new CompanyProfileDto(
            c.Id, c.Name, c.Industry, c.CompanySize,
            c.Website, c.Description,
            c.Logo != null ? _files.GetPublicUrl(c.Logo.FilePath) : null,
            c.ContactEmail, c.Address);
        }
        public async Task<CompanyProfileDto> UpdateProfileAsync(
        Guid companyId, UpdateCompanyProfileDto dto)
        {
            var c = await _uow.Companies.Query(track: true)
            .FirstOrDefaultAsync(x => x.Id == companyId)
            ?? throw new NotFoundException("Company", companyId);
            c.Name = dto.Name;
            c.Industry = dto.Industry;
            c.CompanySize = dto.CompanySize;
            c.Website = dto.Website;
            c.Description = dto.Description;
            c.ContactEmail = dto.ContactEmail;
            c.Address = dto.Address;
            await _uow.SaveChangesAsync();
            return await GetProfileAsync(companyId);
        }
        public async Task<CompanyProfileDto> UploadLogoAsync(
        Guid companyId, Guid userId, IFormFile file)
        {
            if (!_files.ValidateContentType(file,
            "image/png", "image/jpeg", "image/webp"))
                throw new AppValidationException(
                "Only PNG, JPG or WEBP allowed for logo.");
            if (!_files.ValidateSize(file, 2 * 1024 * 1024))
                throw new AppValidationException("Logo must be under 2 MB.");
            var saved = await _files.SaveAsync(
file, FileOwnerType.CompanyLogo, userId);
            var sf = new StoredFile
            {
                Id = saved.FileId,
                OriginalFileName = file.FileName,
                StoredFileName = saved.StoredFileName,
                FilePath = saved.FilePath,
                ContentType = saved.ContentType,
                SizeInBytes = saved.SizeInBytes,
                UploadedByUserId = userId,
                OwnerType = FileOwnerType.CompanyLogo
            };
            await _uow.StoredFiles.AddAsync(sf);
            var c = await _uow.Companies.Query(track: true)
            .FirstOrDefaultAsync(x => x.Id == companyId)
            ?? throw new NotFoundException("Company", companyId);
            c.LogoFileId = sf.Id;
            await _uow.SaveChangesAsync();
            return await GetProfileAsync(companyId);
        }
        public async Task<DashboardDto> GetDashboardAsync(Guid companyId)
        {
            var campaignIds = await _uow.Campaigns.Query()
                .Where(c => c.CompanyId == companyId)
                .Select(c => c.Id)
                .ToListAsync();

            var active = await _uow.Campaigns.Query()
                .CountAsync(c =>
                    c.CompanyId == companyId &&
                    c.Status == CampaignStatus.Published);

            var total = await _uow.Applications.Query()
                .CountAsync(a => campaignIds.Contains(a.CampaignId));

            var pending = await _uow.Applications.Query()
                .CountAsync(a =>
                    campaignIds.Contains(a.CampaignId) &&
                    a.Status == ApplicationStatus.AssessmentCompleted);

            var submitted = await _uow.Results.Query()
                .CountAsync(r =>
                    r.Attempt.CampaignId.HasValue &&
                    campaignIds.Contains(r.Attempt.CampaignId!.Value));

            var passed = await _uow.Results.Query()
                .CountAsync(r =>
                    r.Attempt.CampaignId.HasValue &&
                    campaignIds.Contains(r.Attempt.CampaignId!.Value) &&
                    r.PassedThreshold);

            return new DashboardDto(
                TotalCampaigns: campaignIds.Count,
                ActiveCampaigns: active,
                TotalApplicants: total,
                PendingReview: pending,
                OverallPassRate: submitted == 0 ? 0
                                   : Math.Round(100m * passed / submitted, 2));
        }

        public async Task<List<SmartHire.Application.Dtos.Campaigns.RecentApplicantDto>>
            GetRecentApplicantsAsync(Guid companyId, int limit = 5)
        {
            if (limit <= 0) limit = 5;
            if (limit > 50) limit = 50;

            return await _uow.Applications.Query()
                .Where(a => a.Campaign.CompanyId == companyId)
                .OrderByDescending(a => a.SubmittedAt)
                .Take(limit)
                .Select(a => new SmartHire.Application.Dtos.Campaigns.RecentApplicantDto(
                    a.Id,
                    a.CandidateProfileId,
                    a.CandidateProfile.FirstName + " " + a.CandidateProfile.LastName,
                    a.Campaign.Title,
                    a.CampaignId,
                    a.RankingResult != null ? (int)Math.Round(a.RankingResult.OverallScore) : 0,
                    a.Status == ApplicationStatus.Qualified ||
                    a.Status == ApplicationStatus.Shortlisted ||
                    a.Status == ApplicationStatus.Hired
                        ? "qualified"
                        : a.Status == ApplicationStatus.Rejected ||
                          a.Status == ApplicationStatus.Withdrawn
                            ? "rejected"
                            : "review",
                    a.SubmittedAt))
                .ToListAsync();
        }
    }
}

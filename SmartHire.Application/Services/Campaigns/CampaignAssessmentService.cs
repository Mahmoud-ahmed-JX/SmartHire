// SmartHire.Application/Services/Campaigns/CampaignAssessmentService.cs
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Campaigns;
using SmartHire.Domain.Entities.Hiring;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Services.Campaigns;

public class CampaignAssessmentService : ICampaignAssessmentService
{
    private readonly IUnitOfWork _uow;
    private readonly ICurrentUser _cu;
    private readonly INotificationService _notify;

    public CampaignAssessmentService(
        IUnitOfWork uow,
        ICurrentUser cu,
        INotificationService notify)
    {
        _uow = uow;
        _cu = cu;
        _notify = notify;
    }

    // ✅ ownership already correct:
    // loads campaign AND assessment both filtered by _cu.CompanyId
    public async Task LinkAsync(Guid campaignId, LinkAssessmentDto dto)
    {
        var campaign = await _uow.Campaigns.Query()
            .FirstOrDefaultAsync(c => c.Id == campaignId &&
                                      c.CompanyId == _cu.CompanyId)
            ?? throw new NotFoundException("Campaign", campaignId);

        var assessment = await _uow.Assessments.Query()
            .FirstOrDefaultAsync(a => a.Id == dto.AssessmentId &&
                                      a.CompanyId == _cu.CompanyId)
            ?? throw new NotFoundException("Assessment", dto.AssessmentId);

        if (assessment.Status != AssessmentStatus.Published)
            throw new AppValidationException("Only Published assessments can be linked to a campaign.");

        // Block re-linking an assessment that is already the active link for this campaign.
        var alreadyActive = await _uow.CampaignAssessments.Query()
            .AnyAsync(ca => ca.CampaignId == campaignId &&
                            ca.AssessmentId == dto.AssessmentId &&
                            ca.IsActive);

        if (alreadyActive)
            throw new ConflictException(
                "This assessment is already the active link for this campaign.");

        // Deactivate any other active links so there is only one active assessment per
        // campaign at a time. Old rows are preserved (not deleted) to keep attempt
        // and result records intact.
        var otherActiveLinks = await _uow.CampaignAssessments.Query(track: true)
            .Where(ca => ca.CampaignId == campaignId &&
                         ca.IsActive &&
                         ca.AssessmentId != dto.AssessmentId)
            .ToListAsync();

        foreach (var old in otherActiveLinks)
            old.IsActive = false;

        await _uow.CampaignAssessments.AddAsync(new CampaignAssessment
        {
            CampaignId = campaignId,
            AssessmentId = dto.AssessmentId,
            StartDateTime = dto.StartDateTime,
            EndDateTime = dto.EndDateTime,
            AttemptsAllowed = dto.AttemptsAllowed,
            IsActive = true
        });

        await _uow.SaveChangesAsync();
    }

    // FIX: added ownership check — previously any HR who knew the
    // campaignId could update the config of another company's link
    public async Task UpdateConfigAsync(Guid campaignId, LinkAssessmentDto dto)
    {
        var campaignBelongsToCompany = await _uow.Campaigns.Query()
            .AnyAsync(c => c.Id == campaignId &&
                           c.CompanyId == _cu.CompanyId);

        if (!campaignBelongsToCompany)
            throw new NotFoundException("Campaign", campaignId);

        var link = await _uow.CampaignAssessments.Query(track: true)
            .FirstOrDefaultAsync(ca => ca.CampaignId == campaignId &&
                                       ca.AssessmentId == dto.AssessmentId)
            ?? throw new NotFoundException("Campaign assessment link not found.");

        link.StartDateTime = dto.StartDateTime;
        link.EndDateTime = dto.EndDateTime;
        link.AttemptsAllowed = dto.AttemptsAllowed;

        await _uow.SaveChangesAsync();
    }

    // FIX: added ownership check — previously any HR who knew the
    // campaignId could unlink another company's assessment
    public async Task UnlinkAsync(Guid campaignId)
    {
        var campaignBelongsToCompany = await _uow.Campaigns.Query()
            .AnyAsync(c => c.Id == campaignId &&
                           c.CompanyId == _cu.CompanyId);

        if (!campaignBelongsToCompany)
            throw new NotFoundException("Campaign", campaignId);

        var links = await _uow.CampaignAssessments.Query(track: true)
            .Where(ca => ca.CampaignId == campaignId)
            .ToListAsync();

        foreach (var link in links)
            _uow.CampaignAssessments.Remove(link);

        await _uow.SaveChangesAsync();
    }

    // ✅ ownership already correct:
    // loads campaign filtered by _cu.CompanyId before doing anything
    public async Task NotifyApplicantsAsync(Guid campaignId)
    {
        var campaign = await _uow.Campaigns.Query()
            .FirstOrDefaultAsync(c => c.Id == campaignId &&
                                      c.CompanyId == _cu.CompanyId)
            ?? throw new NotFoundException("Campaign", campaignId);

        var applicantUserIds = await _uow.Applications.Query()
            .Where(a => a.CampaignId == campaignId &&
                        a.Status == ApplicationStatus.AssessmentPending)
            .Select(a => a.CandidateProfile.UserId)
            .ToListAsync();

        foreach (var userId in applicantUserIds)
            await _notify.CreateAsync(
                userId,
                "Assessment Ready",
                $"The assessment for {campaign.Title} is now available.",
                NotificationType.AssessmentInvitation,
                campaignId);

        await _uow.SaveChangesAsync();
    }
}
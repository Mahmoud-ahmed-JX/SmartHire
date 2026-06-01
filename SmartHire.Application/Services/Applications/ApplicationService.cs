using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Campaigns;
using SmartHire.Domain.Entities.Hiring;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Services.Applications
{
    public class ApplicationService : IApplicationService
    {
        private readonly IUnitOfWork _uow;
        private readonly ICurrentUser _cu;
        private readonly INotificationService _notify;
        public ApplicationService(IUnitOfWork uow, ICurrentUser cu, INotificationService notify)
        => (_uow, _cu, _notify) = (uow, cu, notify);

        public async Task<JobApplicationDto> ApplyAsync(Guid campaignId, ApplyToCampaignDto dto)
        {
            var candidateId = _cu.CandidateProfileId!.Value;
            // Rule 1: Campaign exists and is published
            var campaign = await _uow.Campaigns.Query().Include(c => c.Company)
            .FirstOrDefaultAsync(c => c.Id == campaignId &&
            c.Status == CampaignStatus.Published)
            ?? throw new NotFoundException("Campaign not found or not available.");
            // Rule 2: Deadline not passed
            if (DateTime.UtcNow > campaign.ApplicationDeadline)
                throw new ConflictException("The application deadline has passed.");
            // Rule 3: No duplicate application
            var exists = await _uow.Applications.Query()
            .AnyAsync(a => a.CampaignId == campaignId &&
            a.CandidateProfileId == candidateId);
            if (exists) throw new ConflictException("You have already applied to this campaign.");
            // Rule 4: CV required?
            if (campaign.RequireAssessment && dto.CVDocumentId.HasValue)
            {
                var ownsCv = await _uow.CandidateDocs.Query()
                .AnyAsync(d => d.Id == dto.CVDocumentId &&
                d.CandidateProfileId == candidateId);
                if (!ownsCv) throw new ForbiddenException("Invalid CV document.");
            }
            if (!campaign.RequireCoverLetter is false &&
            string.IsNullOrWhiteSpace(dto.CoverLetterText))
            {
                // Rule 5: Cover letter required
                if (campaign.RequireCoverLetter)
                    throw new AppValidationException("A cover letter is required for this campaign.");
            }
            var application = new JobApplication
            {
                CampaignId = campaignId,
                CandidateProfileId = candidateId,
                CVDocumentId = dto.CVDocumentId,
                CoverLetterText = dto.CoverLetterText,
                Status = ApplicationStatus.Submitted,
                SubmittedAt = DateTime.UtcNow
            };
            if (campaign.RequireAssessment)
                application.Status = ApplicationStatus.AssessmentPending;
            await _uow.Applications.AddAsync(application);
            await _uow.StatusHistory.AddAsync(new ApplicationStatusHistory
            {
                JobApplicationId = application.Id,
                FromStatus = ApplicationStatus.Submitted,
                ToStatus = application.Status,
                ChangedAt = DateTime.UtcNow
            });
            await _uow.SaveChangesAsync();
            // Notify HR members of the company
            var hrUsers = await _uow.HRProfiles.Query()
            .Where(h => h.CompanyId == campaign.CompanyId)
            .Select(h => h.UserId).ToListAsync();
            // RelatedEntityId = campaignId so the HR notification can deep-link to
            // the campaign's applicants pipeline (/hr/campaigns/{campaignId}/applicants).
            foreach (var hrUserId in hrUsers)
                await _notify.CreateAsync(hrUserId, "New Application",
                $"A new application was submitted for {campaign.Title}.",
                NotificationType.ApplicationSubmitted, campaignId);

            // Notify the applying candidate when the campaign requires an assessment so
            // they know to start it. Routes to /candidate/applications.
            if (campaign.RequireAssessment)
                await _notify.CreateAsync(_cu.UserId!.Value, "Assessment Required",
                $"You applied to {campaign.Title}. An assessment is required — open My Applications to begin.",
                NotificationType.AssessmentInvitation, campaignId);

            await _uow.SaveChangesAsync();
            return new JobApplicationDto(
            application.Id, campaignId, campaign.Title,
            campaign.Company.Name, application.Status, application.SubmittedAt,
            null, null);
        }
        // The WithdrawAsync function should perform the following steps:
        // 1. Retrieve the application by ID and ensure it belongs to the current candidate.
        // 2. Check if the application is already hired; if so, throw a conflict exception.
        // 3. Update the application status to Withdrawn and save changes.
        public async Task<bool> WithdrawAsync(Guid applicationId)
        {
            var app = await _uow.Applications.Query(track: true)
            .FirstOrDefaultAsync(a => a.Id == applicationId &&
            a.CandidateProfileId == _cu.CandidateProfileId)
            ?? throw new NotFoundException("Application", applicationId);
            if (app.Status == ApplicationStatus.Hired)
                throw new ConflictException("Cannot withdraw a hired application.");
            app.Status = ApplicationStatus.Withdrawn;
            await _uow.SaveChangesAsync();
            return true;
        }
        // The GetMyApplicationsAsync function should perform the following steps:
        // 1. Query the applications for the current candidate, including related campaign and company data.

        public async Task<PagedResult<JobApplicationDto>> GetMyApplicationsAsync(
        int page, int size)
        {
            var query = _uow.Applications.Query()
            .Where(a => a.CandidateProfileId == _cu.CandidateProfileId);
            var total = await query.CountAsync();
            var items = await query
            .OrderByDescending(a => a.SubmittedAt)
            .Skip((page - 1) * size).Take(size)
            .Select(a => new JobApplicationDto(
            a.Id, a.CampaignId, a.Campaign.Title,
            a.Campaign.Company.Name, a.Status, a.SubmittedAt,
            a.Attempts
                .Where(at => at.Mode == AttemptMode.Real)
                .OrderByDescending(at => at.StartedAt)
                .Select(at => (Guid?)at.Id)
                .FirstOrDefault(),
            a.Attempts
                .Where(at => at.Mode == AttemptMode.Real)
                .OrderByDescending(at => at.StartedAt)
                .Select(at => (Guid?)at.AssessmentId)
                .FirstOrDefault()
                ?? a.Campaign.LinkedAssessments
                    .Where(ca => ca.IsActive)
                    .Select(ca => (Guid?)ca.AssessmentId)
                    .FirstOrDefault(),
            a.Attempts
                .Where(at => at.Mode == AttemptMode.Real)
                .OrderByDescending(at => at.StartedAt)
                .Select(at => (AttemptStatus?)at.Status)
                .FirstOrDefault(),
            a.Attempts
                .Where(at => at.Mode == AttemptMode.Real)
                .OrderByDescending(at => at.StartedAt)
                .Select(at => (DateTime?)at.ExpiresAt)
                .FirstOrDefault(),
            // End of the active campaign assessment window (if one is configured)
            a.Campaign.LinkedAssessments
                .Where(ca => ca.IsActive)
                .Select(ca => (DateTime?)ca.EndDateTime)
                .FirstOrDefault()
            ))
            .ToListAsync();
            return PagedResult<JobApplicationDto>.Create(items, total, page, size);
        }

        public async Task<List<ApplicationTimelineEventDto>> GetTimelineAsync(Guid applicationId)
        {
            // Ownership: the candidate may only see their own timelines; HR users
            // belonging to the campaign's company may also see them.
            var app = await _uow.Applications.Query()
                .Include(a => a.Campaign)
                .FirstOrDefaultAsync(a => a.Id == applicationId)
                ?? throw new NotFoundException("Application", applicationId);

            if (_cu.CandidateProfileId.HasValue &&
                app.CandidateProfileId != _cu.CandidateProfileId.Value &&
                (!_cu.CompanyId.HasValue || app.Campaign.CompanyId != _cu.CompanyId.Value))
            {
                throw new ForbiddenException("You cannot view this application's timeline.");
            }

            var history = await _uow.StatusHistory.Query()
                .Where(h => h.JobApplicationId == applicationId)
                .OrderBy(h => h.ChangedAt)
                .ToListAsync();

            var events = new List<ApplicationTimelineEventDto>
            {
                new(
                    "Application Submitted",
                    "Your application was received.",
                    app.SubmittedAt,
                    "info")
            };

            foreach (var h in history)
            {
                var (title, desc, type) = MapStatusEvent(h.FromStatus, h.ToStatus, h.Reason);
                events.Add(new ApplicationTimelineEventDto(title, desc, h.ChangedAt, type));
            }

            return events;
        }

        // HR-only statuses that can be set manually
        private static readonly HashSet<ApplicationStatus> HrTargetStatuses = new()
        {
            ApplicationStatus.Qualified,
            ApplicationStatus.Rejected,
            ApplicationStatus.Shortlisted,
            ApplicationStatus.Hired,
        };

        // Statuses from which no manual change is allowed
        private static readonly HashSet<ApplicationStatus> TerminalStatuses = new()
        {
            ApplicationStatus.Hired,
            ApplicationStatus.Withdrawn,
        };

        public async Task<ApplicationStatus> UpdateStatusAsync(
            Guid campaignId, Guid applicationId,
            UpdateApplicationStatusDto dto,
            Guid hrId, Guid companyId)
        {
            if (!HrTargetStatuses.Contains(dto.Status))
                throw new AppValidationException(
                    $"Status '{dto.Status}' cannot be set manually. " +
                    "Allowed values: Qualified, Rejected, Shortlisted, Hired.");

            var app = await _uow.Applications.Query(track: true)
                .Include(a => a.Campaign)
                .FirstOrDefaultAsync(a => a.Id == applicationId && a.CampaignId == campaignId)
                ?? throw new NotFoundException("Application", applicationId);

            if (app.Campaign.CompanyId != companyId)
                throw new ForbiddenException("You do not have access to this application.");

            if (TerminalStatuses.Contains(app.Status))
                throw new ConflictException(
                    $"Cannot change status of an application that is already '{app.Status}'.");

            if (app.Status == dto.Status)
                throw new ConflictException($"Application is already '{dto.Status}'.");

            var oldStatus = app.Status;
            app.Status = dto.Status;

            await _uow.StatusHistory.AddAsync(new ApplicationStatusHistory
            {
                JobApplicationId = app.Id,
                FromStatus = oldStatus,
                ToStatus = dto.Status,
                ChangedAt = DateTime.UtcNow,
                ChangedByUserId = hrId,
                Reason = dto.Reason,
            });

            await _uow.SaveChangesAsync();
            return app.Status;
        }

        private static (string Title, string Description, string Type) MapStatusEvent(
            ApplicationStatus from, ApplicationStatus to, string? reason)
        {
            return to switch
            {
                ApplicationStatus.Submitted => (
                    "Under Review",
                    "HR is reviewing your application.",
                    "info"),
                ApplicationStatus.AssessmentPending => (
                    "Assessment Scheduled",
                    reason ?? "Your assessment is available — complete it to continue.",
                    "info"),
                ApplicationStatus.AssessmentCompleted => (
                    "Assessment Completed",
                    reason ?? "Your assessment has been submitted.",
                    "success"),
                ApplicationStatus.Qualified => (
                    "Application Qualified",
                    reason ?? "Congratulations — you passed the assessment threshold.",
                    "success"),
                ApplicationStatus.Shortlisted => (
                    "Shortlisted",
                    reason ?? "You have been shortlisted.",
                    "success"),
                ApplicationStatus.Hired => (
                    "Hired",
                    reason ?? "Congratulations — you have been hired.",
                    "success"),
                ApplicationStatus.Rejected => (
                    "Application Not Selected",
                    reason ?? "Thank you for your interest.",
                    "error"),
                ApplicationStatus.Withdrawn => (
                    "Application Withdrawn",
                    reason ?? "You withdrew this application.",
                    "warning"),
                _ => (
                    to.ToString(),
                    reason ?? $"Status changed to {to}.",
                    "info"),
            };
        }
    }
}

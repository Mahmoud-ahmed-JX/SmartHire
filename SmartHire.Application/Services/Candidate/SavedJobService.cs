using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Campaigns;
using SmartHire.Domain.Entities.Candidate;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Services.Candidate
{
    /// <summary>
    /// Manages a candidate's saved (bookmarked) job campaigns.
    /// </summary>
    public class SavedJobService : ISavedJobService
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;

        public SavedJobService(IUnitOfWork uow, IMapper mapper)
            => (_uow, _mapper) = (uow, mapper);

        public async Task<List<CampaignListDto>> GetSavedAsync(Guid candidateId)
        {
            var saved = await _uow.SavedJobs.Query()
                .Where(s => s.CandidateProfileId == candidateId)
                .OrderByDescending(s => s.SavedAt)
                .Select(s => s.CampaignId)
                .ToListAsync();

            if (saved.Count == 0) return new List<CampaignListDto>();

            var campaigns = await _uow.Campaigns.Query()
                .Where(c => saved.Contains(c.Id))
                .Include(c => c.Company)
                .Include(c => c.Applications)
                .ToListAsync();

            // Preserve the saved order (most-recently saved first).
            var ordered = saved
                .Select(id => campaigns.FirstOrDefault(c => c.Id == id))
                .Where(c => c is not null)
                .Select(c => _mapper.Map<CampaignListDto>(c!))
                .ToList();

            return ordered;
        }

        public async Task SaveAsync(Guid candidateId, Guid campaignId)
        {
            var campaign = await _uow.Campaigns.Query()
                .FirstOrDefaultAsync(c => c.Id == campaignId)
                ?? throw new NotFoundException("Campaign", campaignId);

            if (campaign.Status != CampaignStatus.Published)
                throw new ConflictException("Only published jobs can be saved.");

            var already = await _uow.SavedJobs.Query()
                .AnyAsync(s => s.CandidateProfileId == candidateId && s.CampaignId == campaignId);

            // Idempotent: saving an already-saved job is a no-op.
            if (already) return;

            await _uow.SavedJobs.AddAsync(new CandidateSavedJob
            {
                CandidateProfileId = candidateId,
                CampaignId = campaignId,
                SavedAt = DateTime.UtcNow,
            });

            await _uow.SaveChangesAsync();
        }

        public async Task UnsaveAsync(Guid candidateId, Guid campaignId)
        {
            var row = await _uow.SavedJobs.Query(track: true)
                .FirstOrDefaultAsync(s => s.CandidateProfileId == candidateId && s.CampaignId == campaignId);

            // Idempotent: unsaving a job that isn't saved is a no-op.
            if (row is null) return;

            _uow.SavedJobs.Remove(row);
            await _uow.SaveChangesAsync();
        }
    }
}

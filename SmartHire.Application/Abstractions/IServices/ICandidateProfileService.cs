using Microsoft.AspNetCore.Http;
using SmartHire.Application.Dtos.Candidates;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface ICandidateProfileService
    {
        Task<CandidateProfileDto> GetProfileAsync(Guid candidateId);
        Task<CandidateProfileDto> UpdateProfileAsync(Guid candidateId, UpdateCandidateProfileDto dto);
        Task<CandidateSkillDto> AddSkillAsync(Guid candidateId, AddSkillDto dto);
        Task RemoveSkillAsync(Guid candidateId, Guid skillId);
        Task<CandidateDocumentDto> UploadCvAsync(Guid candidateId, Guid userId, IFormFile file);
        Task<List<CandidateDocumentDto>> GetDocumentsAsync(Guid candidateId);
        Task DeleteDocumentAsync(Guid candidateId, Guid docId);
        Task SetDefaultCvAsync(Guid candidateId, Guid docId);
        Task<CandidateSettingDto> GetSettingsAsync(Guid candidateId);
        Task UpdateSettingsAsync(Guid candidateId, UpdateCandidateSettingsDto dto);
    }
}

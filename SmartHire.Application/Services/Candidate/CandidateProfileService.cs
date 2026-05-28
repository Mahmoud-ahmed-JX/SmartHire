using AutoMapper;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Candidates;
using SmartHire.Domain.Entities.Candidate;
using SmartHire.Domain.Entities.Files;
using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Services.Candidate
{
    public class CandidateProfileService : ICandidateProfileService
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;
        private readonly IFileStorageService _files;
        public CandidateProfileService(IUnitOfWork uow, IMapper m, IFileStorageService files)
        => (_uow, _mapper, _files) = (uow, m, files);
        
        public async Task<CandidateProfileDto> GetProfileAsync(Guid candidateId)
        {
            var p = await _uow.Candidates.Query()
            .Where(c => c.Id == candidateId)
            .Include(c => c.User).Include(c => c.Skills)
            .Include(c => c.Experience)
            .Include(c => c.Education)
            .FirstOrDefaultAsync()
            ?? throw new NotFoundException("CandidateProfile", candidateId);
            return _mapper.Map<CandidateProfileDto>(p);
        }
        
        public async Task<CandidateProfileDto> UpdateProfileAsync(Guid candidateId,
        UpdateCandidateProfileDto dto)
        {
            var p = await _uow.Candidates.Query(track: true)
            .FirstOrDefaultAsync(c => c.Id == candidateId)
            ?? throw new NotFoundException("CandidateProfile", candidateId);
            _mapper.Map(dto, p);
            await _uow.SaveChangesAsync();
            return await GetProfileAsync(candidateId);
        }
        
        public async Task<CandidateSkillDto> AddSkillAsync(Guid candidateId, AddSkillDto dto)
        {
            var s = new CandidateSkill
            { CandidateProfileId = candidateId, SkillName = dto.SkillName, Level = dto.Level };
            await _uow.CandidateSkills.AddAsync(s);
            await _uow.SaveChangesAsync();
            return _mapper.Map<CandidateSkillDto>(s);
        }
        public async Task RemoveSkillAsync(Guid candidateId, Guid skillId)
        {
            var s = await _uow.CandidateSkills.Query(track: true)
            .FirstOrDefaultAsync(x => x.Id == skillId &&
            x.CandidateProfileId == candidateId)
            ?? throw new NotFoundException("Skill", skillId);
            _uow.CandidateSkills.Remove(s);
            await _uow.SaveChangesAsync();
        }
        

        public async Task<CandidateDocumentDto> UploadCvAsync(Guid candidateId,
        Guid userId, IFormFile file)
        {
            if (!_files.ValidateContentType(file,
            "application/pdf", "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"))
                throw new AppValidationException("Only PDF or Word files allowed for CV.");
            if (!_files.ValidateSize(file, 5 * 1024 * 1024))
                throw new AppValidationException("CV must be under 5 MB.");
            var saved = await _files.SaveAsync(file, FileOwnerType.CandidateCV, userId);
            var sf = new StoredFile
            {
                Id = saved.FileId,
                OriginalFileName = file.FileName,
                StoredFileName = saved.StoredFileName,
                FilePath = saved.FilePath,
                ContentType = saved.ContentType,
                SizeInBytes = saved.SizeInBytes,
                UploadedByUserId = userId,
                OwnerType = FileOwnerType.CandidateCV
            };
            
            await _uow.StoredFiles.AddAsync(sf);
            var doc = new CandidateDocument
            {
                CandidateProfileId = candidateId,
                StoredFileId = sf.Id,
                DocumentType = DocumentType.CV,
                IsDefault = false,
                UploadedAt = DateTime.UtcNow
            };
            await _uow.CandidateDocs.AddAsync(doc);
            await _uow.SaveChangesAsync();
            return new CandidateDocumentDto(doc.Id, file.FileName, DocumentType.CV,
            false, doc.UploadedAt, _files.GetPublicUrl(saved.FilePath));
        }
        public async Task<List<CandidateDocumentDto>> GetDocumentsAsync(Guid candidateId)
        {
            var docs = await _uow.CandidateDocs.Query()
            .Where(d => d.CandidateProfileId == candidateId)
            .Include(d => d.StoredFile)
            .OrderByDescending(d => d.UploadedAt)
            .ToListAsync();
            
            return docs.Select(d => new CandidateDocumentDto(
            d.Id, d.StoredFile.OriginalFileName, d.DocumentType,
            d.IsDefault, d.UploadedAt,
            _files.GetPublicUrl(d.StoredFile.FilePath))).ToList();
        }
        
        public async Task DeleteDocumentAsync(Guid candidateId, Guid docId)
        {
            var d = await _uow.CandidateDocs.Query(track: true)
            .FirstOrDefaultAsync(x => x.Id == docId &&
            x.CandidateProfileId == candidateId)
            ?? throw new NotFoundException("Document", docId);
            d.IsDeleted = true; d.DeletedAt = DateTime.UtcNow;
            await _uow.SaveChangesAsync();
        }
        
        public async Task SetDefaultCvAsync(Guid candidateId, Guid docId)
        {
            var all = await _uow.CandidateDocs.Query(track: true)
            .Where(d => d.CandidateProfileId == candidateId).ToListAsync();
            
            foreach (var d in all) d.IsDefault = d.Id == docId;
            await _uow.SaveChangesAsync();
        }
        
        public async Task<CandidateSettingDto> GetSettingsAsync(Guid candidateId)
        {
            var s = await _uow.CandidateSettings.Query()
            .FirstOrDefaultAsync(x => x.CandidateProfileId == candidateId)
            ?? new CandidateSetting { CandidateProfileId = candidateId };
            return _mapper.Map<CandidateSettingDto>(s);
        }
        public async Task UpdateSettingsAsync(Guid candidateId, UpdateCandidateSettingsDto dto)
        {
            var s = await _uow.CandidateSettings.Query(track: true)
            .FirstOrDefaultAsync(x => x.CandidateProfileId == candidateId);
            if (s is null)
            {
                s = new CandidateSetting { CandidateProfileId = candidateId };
                await _uow.CandidateSettings.AddAsync(s);
            }
            _mapper.Map(dto, s);
            await _uow.SaveChangesAsync();
        }
    }
}

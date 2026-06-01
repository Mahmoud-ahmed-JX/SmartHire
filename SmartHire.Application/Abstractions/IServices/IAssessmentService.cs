using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Assessments;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface IAssessmentService
    {
        // Assessment
        Task<PagedResult<AssessmentDto>> GetListAsync(int page, int size);
        Task<AssessmentDto> GetByIdAsync(Guid id);
        Task<AssessmentDto> CreateAsync(CreateAssessmentDto dto);
        Task<AssessmentDto> UpdateAsync(Guid id, UpdateAssessmentDto dto);
        Task DeleteAsync(Guid id);
        Task<bool> PublishAsync(Guid id);
        Task<bool> ArchiveAsync(Guid id);
        Task<AssessmentDto> DuplicateAsync(Guid id);

        // Sections
        Task<AssessmentSectionDto> AddSectionAsync(Guid assessmentId, CreateSectionDto dto);
        Task<AssessmentSectionDto> UpdateSectionAsync(Guid sectionId, CreateSectionDto dto);
        Task DeleteSectionAsync(Guid sectionId);
        Task ReorderSectionsAsync(Guid assessmentId, List<Guid> orderedIds);

        // Linked campaigns
        Task<List<LinkedCampaignSummaryDto>> GetLinkedCampaignsAsync(Guid assessmentId);
    }
}

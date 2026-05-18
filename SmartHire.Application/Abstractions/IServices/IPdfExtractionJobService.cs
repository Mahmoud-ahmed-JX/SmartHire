using Microsoft.AspNetCore.Http;
using SmartHire.Application.Dtos.Assessments;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface IPdfExtractionJobService
    {
        Task<PdfJobDto> UploadAndExtractAsync(IFormFile file, Guid companyId, Guid userId);

        Task<PdfJobDto> GetJobAsync(Guid jobId, Guid companyId);

        Task<List<ExtractedDraftDto>> GetDraftsAsync(Guid jobId, Guid companyId);

        Task<List<QuestionDto>> ConvertAsync(
            Guid jobId,
            Guid sectionId,
            List<Guid> draftIds,
            Guid companyId,
            Guid hrId);
    }
}

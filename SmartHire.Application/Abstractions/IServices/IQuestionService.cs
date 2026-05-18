using SmartHire.Application.Dtos.Assessments;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface IQuestionService
    {
        Task<QuestionDto> GetInSectionAsync(Guid sectionId, Guid questionId);

        Task<QuestionDto> AddToSectionAsync(Guid sectionId, CreateQuestionDto dto);

        Task<QuestionDto> UpdateInSectionAsync(
            Guid sectionId,
            Guid questionId,
            CreateQuestionDto dto);

        Task RemoveFromSectionAsync(Guid sectionId, Guid questionId);

        Task ReorderInSectionAsync(Guid sectionId, List<Guid> orderedQuestionIds);
    }
}

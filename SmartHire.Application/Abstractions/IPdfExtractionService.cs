using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions
{
    public interface IPdfExtractionService
    {
        Task<string> ExtractTextAsync(string filePath);
        List<ExtractedQuestionData> ParseQuestions(string text);
    }
    public record ExtractedQuestionData(
        string QuestionText,
        QuestionType QuestionType,
        List<(string Text, bool IsCorrect)> Options,
        string? SuggestedCorrectAnswer
    );
}

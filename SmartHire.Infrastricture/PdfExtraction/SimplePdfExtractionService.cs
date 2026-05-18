using SmartHire.Application.Abstractions;
using SmartHire.Domain.Enums;
using System.Text;
using System.Text.RegularExpressions;
using UglyToad.PdfPig;

namespace SmartHire.Infrastructure.PdfExtraction;

public class SimplePdfExtractionService : IPdfExtractionService
{
    public async Task<string> ExtractTextAsync(string filePath)
    {
        return await Task.Run(() =>
        {
            using var pdf = PdfDocument.Open(filePath);

            var sb = new StringBuilder();

            foreach (var page in pdf.GetPages())
            {
                var words = page.GetWords().ToList();

                var lines = words
                    .GroupBy(w => Math.Round(w.BoundingBox.Bottom, 1))
                    .OrderByDescending(g => g.Key)
                    .Select(g => string.Join(" ",
                        g.OrderBy(w => w.BoundingBox.Left)
                         .Select(w => w.Text)));

                foreach (var line in lines)
                {
                    if (!string.IsNullOrWhiteSpace(line))
                        sb.AppendLine(line);
                }

                sb.AppendLine();
            }

            return sb.ToString();
        });
    }

    public List<ExtractedQuestionData> ParseQuestions(string text)
    {
        var results = new List<ExtractedQuestionData>();

        var lines = text
            .Replace("\r\n", "\n")
            .Replace("\r", "\n")
            .Split('\n', StringSplitOptions.RemoveEmptyEntries)
            .Select(l => l.Trim())
            .Where(l => !string.IsNullOrWhiteSpace(l))
            .ToList();

        QuestionBuilder? current = null;

        foreach (var line in lines)
        {
            if (IsQuestionLine(line))
            {
                if (current != null)
                    results.Add(current.Build());

                current = new QuestionBuilder(CleanQuestionText(line));
            }
            else if (IsOptionLine(line, out var letter, out var optText) && current != null)
            {
                current.AddOption(letter!, optText!);
            }
            else if (IsAnswerLine(line, out var answer) && current != null)
            {
                current.SetCorrect(answer!);
            }
        }

        if (current != null)
            results.Add(current.Build());

        return results;
    }

    private static bool IsQuestionLine(string line)
    {
        return Regex.IsMatch(line, @"^(?:Q\s*)?\d+[\.\)]\s+.+", RegexOptions.IgnoreCase);
    }

    private static bool IsOptionLine(string line, out string? letter, out string? text)
    {
        var match = Regex.Match(line, @"^([A-Da-d])[\.\)]\s*(.+)$");

        letter = match.Success ? match.Groups[1].Value.ToUpper() : null;
        text = match.Success ? match.Groups[2].Value.Trim() : null;

        return match.Success;
    }

    private static bool IsAnswerLine(string line, out string? answer)
    {
        var match = Regex.Match(
            line,
            @"^(?:Answer|Correct|Key)\s*:?\s*([A-Da-d])",
            RegexOptions.IgnoreCase
        );

        answer = match.Success ? match.Groups[1].Value.ToUpper() : null;

        return match.Success;
    }

    private static string CleanQuestionText(string line)
    {
        return Regex.Replace(
            line,
            @"^(?:Q\s*)?\d+[\.\)]\s+",
            "",
            RegexOptions.IgnoreCase
        ).Trim();
    }

    private class QuestionBuilder
    {
        private readonly string _text;
        private readonly List<(string Letter, string Text)> _options = new();
        private string? _correctLetter;

        public QuestionBuilder(string text)
        {
            _text = text;
        }

        public void AddOption(string letter, string text)
        {
            _options.Add((letter, text));
        }

        public void SetCorrect(string letter)
        {
            _correctLetter = letter;
        }

        public ExtractedQuestionData Build()
        {
            return new ExtractedQuestionData(
                _text,
                _options.Count > 0 ? QuestionType.SingleChoice : QuestionType.OpenEnded,
                _options.Select(o => (o.Text, o.Letter == _correctLetter)).ToList(),
                _correctLetter
            );
        }
    }
}
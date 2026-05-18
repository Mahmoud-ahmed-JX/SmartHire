// SmartHire.Application/Services/PdfExtraction/PdfExtractionJobService.cs
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Assessments;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Entities.Files;
using SmartHire.Domain.Enums;
using System.Text.Json;

namespace SmartHire.Application.Services.PdfExtraction;

public class PdfExtractionJobService : IPdfExtractionJobService
{
    private readonly IUnitOfWork _uow;
    private readonly IFileStorageService _files;
    private readonly IPdfExtractionService _extractor;

    public PdfExtractionJobService(
        IUnitOfWork uow,
        IFileStorageService files,
        IPdfExtractionService extractor)
    {
        _uow = uow;
        _files = files;
        _extractor = extractor;
    }

    // -------------------------------------------------------------------------
    // Upload & Extract
    // -------------------------------------------------------------------------

    public async Task<PdfJobDto> UploadAndExtractAsync(
        IFormFile file,
        Guid companyId,
        Guid userId)
    {
        if (companyId == Guid.Empty)
            throw new AppValidationException("Company id is required.");

        if (userId == Guid.Empty)
            throw new AppValidationException("User id is required.");

        if (file is null || file.Length == 0)
            throw new AppValidationException("File is required.");

        if (!_files.ValidateContentType(file, "application/pdf"))
            throw new AppValidationException("Only PDF files are allowed for now.");

        if (!_files.ValidateSize(file, 20 * 1024 * 1024))
            throw new AppValidationException("File must be under 20 MB.");

        var saved = await _files.SaveAsync(file, FileOwnerType.PdfImport, userId);

        var storedFile = new StoredFile
        {
            Id = saved.FileId,
            OriginalFileName = file.FileName,
            StoredFileName = saved.StoredFileName,
            FilePath = saved.FilePath,
            ContentType = saved.ContentType,
            SizeInBytes = saved.SizeInBytes,
            UploadedByUserId = userId,
            OwnerType = FileOwnerType.PdfImport
        };

        await _uow.StoredFiles.AddAsync(storedFile);

        var job = new PdfExtractionJob
        {
            UploadedFileId = storedFile.Id,
            CompanyId = companyId,
            Status = ExtractionStatus.Processing
        };

        await _uow.PdfJobs.AddAsync(job);
        await _uow.SaveChangesAsync();

        try
        {
            // IFileStorageService.GetPhysicalPath resolves the path —
            // IWebHostEnvironment stays in Infrastructure where it belongs
            var fullPath = _files.GetPhysicalPath(saved.FilePath);
            var text = await _extractor.ExtractTextAsync(fullPath);
            var parsedQuestions = _extractor.ParseQuestions(text);

            job.ExtractedText = text;
            job.Status = ExtractionStatus.Completed;
            job.CompletedAt = DateTime.UtcNow;

            foreach (var parsed in parsedQuestions)
            {
                var draft = new ExtractedQuestionDraft
                {
                    PdfExtractionJobId = job.Id,
                    QuestionText = parsed.QuestionText,
                    QuestionType = parsed.QuestionType,
                    Difficulty = AssessmentDifficulty.Medium,
                    Category = QuestionCategory.General,
                    SuggestedOptionsJson = JsonSerializer.Serialize(
                        parsed.Options.Select(o => new DraftOption
                        {
                            Text = o.Text,
                            IsCorrect = o.IsCorrect
                        }).ToList()),
                    SuggestedCorrectAnswer = parsed.SuggestedCorrectAnswer,
                    IsSelected = false
                };

                await _uow.DraftQuestions.AddAsync(draft);
            }

            await _uow.SaveChangesAsync();
            return await GetJobAsync(job.Id, companyId);
        }
        catch (Exception ex)
        {
            job.Status = ExtractionStatus.Failed;
            job.ErrorMessage = ex.Message;
            job.CompletedAt = DateTime.UtcNow;

            await _uow.SaveChangesAsync();
            return await GetJobAsync(job.Id, companyId);
        }
    }

    // -------------------------------------------------------------------------
    // Get Job / Drafts
    // -------------------------------------------------------------------------

    public async Task<PdfJobDto> GetJobAsync(Guid jobId, Guid companyId)
    {
        var job = await _uow.PdfJobs.Query()
            .FirstOrDefaultAsync(j => j.Id == jobId && j.CompanyId == companyId)
            ?? throw new NotFoundException("PdfExtractionJob", jobId);

        var draftCount = await _uow.DraftQuestions.Query()
            .CountAsync(d => d.PdfExtractionJobId == job.Id);

        return new PdfJobDto
        {
            Id = job.Id,
            Status = job.Status,
            ErrorMessage = job.ErrorMessage,
            DraftCount = draftCount,
            CreatedAt = job.CreatedAt
        };
    }

    public async Task<List<ExtractedDraftDto>> GetDraftsAsync(
        Guid jobId,
        Guid companyId)
    {
        await GetJobAsync(jobId, companyId);  // ownership check

        return await _uow.DraftQuestions.Query()
            .Where(d => d.PdfExtractionJobId == jobId)
            .OrderBy(d => d.CreatedAt)
            .Select(d => new ExtractedDraftDto
            {
                Id = d.Id,
                QuestionText = d.QuestionText,
                QuestionType = d.QuestionType,
                Difficulty = d.Difficulty,
                Category = d.Category,
                SuggestedOptionsJson = d.SuggestedOptionsJson,
                IsSelected = d.IsSelected
            })
            .ToListAsync();
    }

    // -------------------------------------------------------------------------
    // Convert selected drafts → real Question + AssessmentQuestion rows
    // -------------------------------------------------------------------------

    public async Task<List<QuestionDto>> ConvertAsync(
        Guid jobId,
        Guid sectionId,
        List<Guid> draftIds,
        Guid companyId,
        Guid hrId)
    {
        if (companyId == Guid.Empty)
            throw new AppValidationException("Company id is required.");

        if (hrId == Guid.Empty)
            throw new AppValidationException("HR id is required.");

        if (sectionId == Guid.Empty)
            throw new AppValidationException("Section id is required.");

        if (draftIds is null || draftIds.Count == 0)
            throw new AppValidationException("At least one draft question must be selected.");

        var distinctDraftIds = draftIds.Distinct().ToList();

        await GetJobAsync(jobId, companyId);  // ownership check

        var section = await _uow.Sections.Query()
            .Include(s => s.Assessment)
            .FirstOrDefaultAsync(s =>
                s.Id == sectionId &&
                s.Assessment.CompanyId == companyId)
            ?? throw new NotFoundException("AssessmentSection", sectionId);

        if (section.Assessment.Status != AssessmentStatus.Draft)
            throw new AppValidationException(
                "Questions can only be added to a Draft assessment.");

        var drafts = await _uow.DraftQuestions.Query(track: true)
            .Where(d =>
                d.PdfExtractionJobId == jobId &&
                distinctDraftIds.Contains(d.Id))
            .ToListAsync();

        if (drafts.Count != distinctDraftIds.Count)
            throw new AppValidationException(
                "One or more selected draft questions were not found for this PDF job.");

        var createdQuestions = new List<QuestionDto>();

        await _uow.BeginTransactionAsync();

        try
        {
            foreach (var draft in drafts)
            {
                var options = DeserializeOptions(draft.SuggestedOptionsJson)
                    .Where(o => !string.IsNullOrWhiteSpace(o.Text))
                    .ToList();

                // fewer than 2 valid options → OpenEnded so ValidateQuestion
                // never throws on a 1-option SingleChoice from the parser
                var questionType = options.Count < 2
                    ? QuestionType.OpenEnded
                    : draft.QuestionType;

                var question = new Question
                {
                    CompanyId = companyId,
                    CreatedByHRId = hrId,
                    Text = draft.QuestionText,
                    Type = questionType,
                    Category = draft.Category,
                    Topic = "PDF Import",
                    Difficulty = draft.Difficulty,
                    ScorePoints = 1,
                    IsArchived = false,
                    IsDeleted = false
                };

                foreach (var (opt, i) in options.Select((opt, i) => (opt, i)))
                    question.Options.Add(new QuestionOption
                    {
                        Text = opt.Text!,
                        IsCorrect = opt.IsCorrect,
                        OrderIndex = i + 1
                    });

                await _uow.Questions.AddAsync(question);

                var nextOrder = await _uow.AssessmentQuestions.Query()
                    .CountAsync(aq => aq.AssessmentSectionId == sectionId);

                await _uow.AssessmentQuestions.AddAsync(new AssessmentQuestion
                {
                    AssessmentSectionId = sectionId,
                    QuestionId = question.Id,
                    OrderIndex = nextOrder + 1
                });

                draft.IsSelected = true;
                createdQuestions.Add(ToDto(question));
            }

            // one SaveChangesAsync covers all questions, options,
            // links, and draft flag updates in a single round trip
            await _uow.SaveChangesAsync();
            await _uow.CommitTransactionAsync();

            return createdQuestions;
        }
        catch
        {
            await _uow.RollbackTransactionAsync();
            throw;
        }
    }

    // -------------------------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------------------------

    private static List<DraftOption> DeserializeOptions(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
            return new List<DraftOption>();

        try
        {
            return JsonSerializer.Deserialize<List<DraftOption>>(json)
                   ?? new List<DraftOption>();
        }
        catch
        {
            return new List<DraftOption>();
        }
    }

    private static QuestionDto ToDto(Question question)
    {
        return new QuestionDto
        {
            Id = question.Id,
            Text = question.Text,
            Type = question.Type,
            Category = question.Category,
            Topic = question.Topic,
            Difficulty = question.Difficulty,
            ScorePoints = question.ScorePoints,
            CodeSnippet = question.CodeSnippet,
            ImageUrl = question.ImageUrl,
            IsArchived = question.IsArchived,
            Options = question.Options
                .OrderBy(o => o.OrderIndex)
                .Select(o => new QuestionOptionDto
                {
                    Id = o.Id,
                    Text = o.Text,
                    IsCorrect = o.IsCorrect,
                    OrderIndex = o.OrderIndex
                })
                .ToList()
        };
    }

    private sealed class DraftOption
    {
        public string? Text { get; set; }
        public bool IsCorrect { get; set; }
    }
}
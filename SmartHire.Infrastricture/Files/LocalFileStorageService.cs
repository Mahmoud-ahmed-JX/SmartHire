using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using SmartHire.Application.Abstractions;
using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Infrastructure.Files
{
    public class LocalFileStorageService : IFileStorageService
    {
        
        private readonly IWebHostEnvironment _env;
        private readonly ILogger<LocalFileStorageService> _logger;
        private const string UploadRoot = "uploads";
        private static readonly Dictionary<FileOwnerType, string[]> AllowedTypes = new()
        {
            [FileOwnerType.CandidateCV] = new[] { "application/pdf", "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
            [FileOwnerType.CompanyLogo] = new[] { "image/png", "image/jpeg", "image/webp" },
    [FileOwnerType.PdfImport] = new[] { "application/pdf" },
};
private static readonly Dictionary<FileOwnerType, long> MaxSizes = new()
{
    [FileOwnerType.CandidateCV] = 5 * 1024 * 1024, // 5 MB
    [FileOwnerType.CompanyLogo] = 2 * 1024 * 1024, // 2 MB
    [FileOwnerType.PdfImport] = 20 * 1024 * 1024, // 20 MB
};
        public LocalFileStorageService(IWebHostEnvironment env,
        ILogger<LocalFileStorageService> logger)
        => (_env, _logger) = (env, logger);
        public async Task<StoredFileResult> SaveAsync(
     IFormFile file,
     FileOwnerType ownerType,
     Guid uploadedByUserId)
        {
            if (file is null || file.Length == 0)
                throw new InvalidOperationException("File is required.");

            if (file.FileName.Contains("..") ||
                file.FileName.Contains("/") ||
                file.FileName.Contains("\\"))
            {
                throw new InvalidOperationException("Invalid file name.");
            }

            if (!AllowedTypes.TryGetValue(ownerType, out var allowedTypes))
                throw new InvalidOperationException("Unsupported file owner type.");

            if (!ValidateContentType(file, allowedTypes))
            {
                var allowed = ownerType == FileOwnerType.PdfImport ? "PDF" :
                              ownerType == FileOwnerType.CompanyLogo ? "PNG, JPEG, or WebP" :
                              "PDF or Word document";
                throw new InvalidOperationException($"Invalid file type. Only {allowed} files are accepted.");
            }

            if (!MaxSizes.TryGetValue(ownerType, out var maxSize))
                throw new InvalidOperationException("Unsupported file owner type.");

            if (!ValidateSize(file, maxSize))
            {
                var mb = maxSize / (1024 * 1024);
                throw new InvalidOperationException($"File is too large. Maximum allowed size is {mb} MB.");
            }

            var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
            var stored = $"{Guid.NewGuid()}{ext}";
            var subfolder = ownerType.ToString().ToLowerInvariant();

            var relPath = Path.Combine(UploadRoot, subfolder, stored);
            var fullPath = Path.Combine(_env.WebRootPath, relPath);

            Directory.CreateDirectory(Path.GetDirectoryName(fullPath)!);

            await using var stream = new FileStream(fullPath, FileMode.Create);
            await file.CopyToAsync(stream);

            var fileId = Guid.NewGuid();

            return new StoredFileResult(
                fileId,
                stored,
                relPath,
                file.ContentType,
                file.Length
            );
        }
        public Task DeleteAsync(string storedFileName)
        {
            // Search all subfolders for the stored filename
            var root = Path.Combine(_env.WebRootPath, UploadRoot);
            foreach (var f in Directory.EnumerateFiles(root, storedFileName, SearchOption.AllDirectories))
                File.Delete(f);
            return Task.CompletedTask;
        }
        public string GetPublicUrl(string filePath) => "/" + filePath.Replace("\\", "/");
        public bool ValidateContentType(IFormFile file, params string[] allowed) =>
        allowed.Contains(file.ContentType.ToLower());
        public bool ValidateSize(IFormFile file, long maxBytes) =>
        file.Length <= maxBytes;

        public string GetPhysicalPath(string filePath)
        {
            if (Path.IsPathRooted(filePath)) return filePath;
            return Path.Combine(_env.WebRootPath, filePath);
        }
    }
        

}

using Microsoft.AspNetCore.Http;
using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions
{
    public interface IFileStorageService
    {
        Task<StoredFileResult> SaveAsync(IFormFile file, FileOwnerType ownerType, Guid uploadedByUserId);
        Task DeleteAsync(string storedFileName);
        string GetPublicUrl(string filePath);
        bool ValidateContentType(IFormFile file, params string[] allowedTypes);
        bool ValidateSize(IFormFile file, long maxBytes);
        string GetPhysicalPath(string filePath);
    }
    public record StoredFileResult(Guid FileId, string StoredFileName, string FilePath, string ContentType, long SizeInBytes);
}

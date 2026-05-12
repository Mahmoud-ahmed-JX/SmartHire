using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Candidates
{
    public record CandidateDocumentDto(
 Guid Id, string OriginalFileName, DocumentType DocumentType,
 bool IsDefault, DateTime UploadedAt, string DownloadUrl
 );
}

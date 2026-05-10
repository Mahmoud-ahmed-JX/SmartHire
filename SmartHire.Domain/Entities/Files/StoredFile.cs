using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Domain.Entities.Files
{
    public class StoredFile : BaseEntity
    {
        public string OriginalFileName { get; set; } = default!;
        public string StoredFileName { get; set; } = default!; // Guid.ext
        public string FilePath { get; set; } = default!;
        public string ContentType { get; set; } = default!;
        public long SizeInBytes { get; set; }
        public Guid UploadedByUserId { get; set; }
        public FileOwnerType OwnerType { get; set; }
    }
}

using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Assessments
{
    public class PdfJobDto
    {
        public Guid Id { get; set; }

        public ExtractionStatus Status { get; set; }

        public string? ErrorMessage { get; set; }

        public int DraftCount { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}

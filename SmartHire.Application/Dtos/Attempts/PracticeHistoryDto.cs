using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Attempts
{
    public class PracticeHistoryDto
    {
        public Guid AttemptId { get; set; }
        public Guid AssessmentId { get; set; }
        public string AssessmentName { get; set; } = string.Empty;
        public AttemptStatus Status { get; set; }
        public decimal? Percentage { get; set; }
        public DateTime StartedAt { get; set; }
        public DateTime? SubmittedAt { get; set; }
    }
}

using SmartHire.Domain.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Domain.Entities.Candidate
{
    public class CandidateSetting : BaseEntity
    {
        public Guid CandidateProfileId { get; set; }
        public bool EmailNotificationsEnabled { get; set; } = true;
        public bool JobAlertsEnabled { get; set; } = true;
        public bool AssessmentRemindersEnabled { get; set; } = true;
        public bool ProgressUpdatesEnabled { get; set; } = true;
        public bool DailyDigestEnabled { get; set; } = false;
        public bool ProductUpdatesEnabled { get; set; } = false;
        public bool MarketingNotificationsEnabled { get; set; } = false;
        public string Language { get; set; } = "en";
        public string TimeZone { get; set; } = "UTC";
        public string DateFormat { get; set; } = "dd/MM/yyyy";
        public bool TwoFactorEnabled { get; set; } = false; // placeholder
        public CandidateProfile CandidateProfile { get; set; } = default!;
    }
}

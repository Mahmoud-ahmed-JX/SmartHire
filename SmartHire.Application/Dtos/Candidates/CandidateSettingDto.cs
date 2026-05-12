using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Candidates
{
    public record CandidateSettingDto(
    bool EmailNotificationsEnabled,
    bool JobAlertsEnabled,
    bool AssessmentRemindersEnabled,
    bool ProgressUpdatesEnabled,
    bool DailyDigestEnabled,
    bool ProductUpdatesEnabled,
    bool MarketingNotificationsEnabled,
    string Language,
    string TimeZone,
    string DateFormat,
    bool TwoFactorEnabled
);
}

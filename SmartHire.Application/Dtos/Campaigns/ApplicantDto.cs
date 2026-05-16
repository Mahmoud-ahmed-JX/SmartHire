using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Campaigns
{
    public record ApplicantDto(
Guid ApplicationId, Guid CandidateProfileId, string FullName, string Email,
ApplicationStatus Status, DateTime SubmittedAt,
decimal? OverallScore, int? FinalRank
);
}

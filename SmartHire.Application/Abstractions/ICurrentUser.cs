using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions
{
    public interface ICurrentUser
    {
        Guid? UserId { get; }
        string? Email { get; }
        string? Role { get; }
        Guid? CandidateProfileId { get; }
        Guid? CompanyId { get; }
        Guid? HRProfileId { get; }
        bool IsInRole(string role);
        bool IsAuthenticated { get; }
    }
}

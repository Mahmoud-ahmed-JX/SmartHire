using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Auth
{
    public record AuthResponseDto(
        string AccessToken,
        string RefreshToken,
        DateTime ExpiresAt,
        string Role,
        Guid UserId,
        string FullName,
        string Email
        );
}

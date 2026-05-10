using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Auth
{
    public record ResetPasswordDto(string Email, string Token, string NewPassword, string ConfirmPassword);
}

using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Auth
{
    public record ChangePasswordDto(string CurrentPassword, string NewPassword, string ConfirmPassword);
}

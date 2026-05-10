using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions
{
    public interface IEmailService
    {
        Task SendAsync(string to, string subject, string body);
        Task SendPasswordResetAsync(string to, string resetToken, string resetUrl);
    }
    }

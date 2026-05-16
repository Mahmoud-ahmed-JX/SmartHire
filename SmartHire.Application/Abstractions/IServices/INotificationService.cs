using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface INotificationService
    {
        Task CreateAsync(Guid userId, string title, string message,
            NotificationType type, Guid? relatedId = null);
    }
}

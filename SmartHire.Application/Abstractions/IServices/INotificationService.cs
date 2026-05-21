// SmartHire.Application/Abstractions/IServices/INotificationService.cs
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Notifications;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Abstractions.IServices;

public interface INotificationService
{
    // Write — called internally by services
    Task CreateAsync(Guid userId, string title, string message,
        NotificationType type, Guid? relatedId = null);

    // Read — called by controller
    Task<PagedResult<NotificationDto>> GetAsync(
        Guid userId, int page, int size);

    Task<int> GetUnreadCountAsync(Guid userId);

    // Mark read
    Task MarkReadAsync(Guid notificationId, Guid userId);
    Task MarkAllReadAsync(Guid userId);

    // Delete
    Task DeleteAsync(Guid notificationId, Guid userId);
}
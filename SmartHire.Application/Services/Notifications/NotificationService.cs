// SmartHire.Application/Services/Notifications/NotificationService.cs
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Notifications;
using SmartHire.Domain.Entities.Notifications;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Services.Notifications;

public class NotificationService : INotificationService
{
    private readonly IUnitOfWork _uow;

    public NotificationService(IUnitOfWork uow) => _uow = uow;

    // ── Write ────────────────────────────────────────────────────────────────
    public async Task CreateAsync(
        Guid userId, string title, string message,
        NotificationType type, Guid? relatedId = null)
    {
        await _uow.Notifications.AddAsync(new Notification
        {
            UserId = userId,
            Title = title,
            Message = message,
            Type = type,
            RelatedEntityId = relatedId,
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        });

        await _uow.SaveChangesAsync();
    }

    // ── Read ─────────────────────────────────────────────────────────────────
    public async Task<PagedResult<NotificationDto>> GetAsync(
        Guid userId, int page, int size)
    {
        var query = _uow.Notifications.Query()
            .Where(n => n.UserId == userId)
            .OrderByDescending(n => n.CreatedAt);

        var total = await query.CountAsync();

        var items = await query
            .Skip((page - 1) * size)
            .Take(size)
            .Select(n => new NotificationDto
            {
                Id = n.Id,
                Title = n.Title,
                Message = n.Message,
                Type = n.Type,
                IsRead = n.IsRead,
                RelatedEntityId = n.RelatedEntityId,
                CreatedAt = n.CreatedAt
            })
            .ToListAsync();

        return PagedResult<NotificationDto>.Create(items, total, page, size);
    }

    public async Task<int> GetUnreadCountAsync(Guid userId)
        => await _uow.Notifications.Query()
            .CountAsync(n => n.UserId == userId && !n.IsRead);

    // ── Mark read ─────────────────────────────────────────────────────────────
    public async Task MarkReadAsync(Guid notificationId, Guid userId)
    {
        var notification = await _uow.Notifications.Query(track: true)
            .FirstOrDefaultAsync(n =>
                n.Id == notificationId &&
                n.UserId == userId)
            ?? throw new NotFoundException("Notification", notificationId);

        if (notification.IsRead) return; // already read — no-op

        notification.IsRead = true;
        await _uow.SaveChangesAsync();
    }

    public async Task MarkAllReadAsync(Guid userId)
    {
        await _uow.Notifications.Query()
            .Where(n => n.UserId == userId && !n.IsRead)
            .ExecuteUpdateAsync(s =>
                s.SetProperty(n => n.IsRead, true));
    }

    // ── Delete ────────────────────────────────────────────────────────────────
    public async Task DeleteAsync(Guid notificationId, Guid userId)
    {
        var notification = await _uow.Notifications.Query(track: true)
            .FirstOrDefaultAsync(n =>
                n.Id == notificationId &&
                n.UserId == userId)
            ?? throw new NotFoundException("Notification", notificationId);

        _uow.Notifications.Remove(notification);
        await _uow.SaveChangesAsync();
    }
}
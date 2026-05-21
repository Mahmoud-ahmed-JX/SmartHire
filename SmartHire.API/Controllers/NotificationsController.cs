// SmartHire.API/Controllers/NotificationsController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Notifications;

namespace SmartHire.API.Controllers;

[ApiController]
[Route("api/notifications")]
[Authorize]  // both Candidate and HR can receive notifications
public class NotificationsController : ControllerBase
{
    private readonly INotificationService _svc;
    private readonly ICurrentUser _cu;

    public NotificationsController(INotificationService svc, ICurrentUser cu)
    {
        _svc = svc;
        _cu  = cu;
    }

    // GET /api/notifications
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<NotificationDto>>>> GetAll(
        [FromQuery] int page = 1, [FromQuery] int size = 20)
        => Ok(ApiResponse<PagedResult<NotificationDto>>.Ok(
            await _svc.GetAsync(_cu.UserId!.Value, page, size)));

    // GET /api/notifications/unread-count
    [HttpGet("unread-count")]
    public async Task<ActionResult<ApiResponse<int>>> UnreadCount()
        => Ok(ApiResponse<int>.Ok(
            await _svc.GetUnreadCountAsync(_cu.UserId!.Value)));

    // PUT /api/notifications/{id}/read
    [HttpPut("{id:guid}/read")]
    public async Task<ActionResult<ApiResponse<bool>>> MarkRead(Guid id)
    {
        await _svc.MarkReadAsync(id, _cu.UserId!.Value);
        return Ok(ApiResponse<bool>.Ok(true));
    }

    // PUT /api/notifications/read-all
    [HttpPut("read-all")]
    public async Task<ActionResult<ApiResponse<bool>>> MarkAllRead()
    {
        await _svc.MarkAllReadAsync(_cu.UserId!.Value);
        return Ok(ApiResponse<bool>.Ok(true));
    }

    // DELETE /api/notifications/{id}
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse<bool>>> Delete(Guid id)
    {
        await _svc.DeleteAsync(id, _cu.UserId!.Value);
        return Ok(ApiResponse<bool>.Ok(true));
    }
}
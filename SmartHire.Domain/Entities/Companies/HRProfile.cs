

namespace SmartHire.Domain.Entities.Companies
{
    public class HRProfile : BaseEntity
    {
        public Guid UserId { get; set; }
        public Guid CompanyId { get; set; }
        public string FullName { get; set; } = default!;
        public string? JobTitle { get; set; }
        public ApplicationUser User { get; set; } = default!;
        public Company Company { get; set; } = default!;
    }
}



namespace SmartHire.Domain.Entities.Companies
{
    public class CompanySetting : BaseEntity
    {
        public Guid CompanyId { get; set; }
        public string DefaultLanguage { get; set; } = "en";
        public string DefaultTimeZone { get; set; } = "UTC";
        public string? EmailFromName { get; set; }
        public string? BrandingPrimaryColor { get; set; }
        public Company Company { get; set; } = default!;
    }
}

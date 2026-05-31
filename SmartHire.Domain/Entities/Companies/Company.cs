



namespace SmartHire.Domain.Entities.Companies
{
    public class Company : BaseEntity
    {
        public string Name { get; set; } = default!;
        public string Industry { get; set; } = default!;
        public string CompanySize { get; set; } = default!;
        public string? Website { get; set; }
        public string? Description { get; set; }
        public string? ContactEmail { get; set; }
        public string? Address { get; set; }
        public Guid? LogoFileId { get; set; }
        public StoredFile? Logo { get; set; }
        public ICollection<HRProfile> HRProfiles { get; set; } = new List<HRProfile>();
        public ICollection<HiringCampaign> Campaigns { get; set; } = new List<HiringCampaign>();
        public ICollection<Assessment> Assessments { get; set; } = new List<Assessment>();
        public ICollection<Question> Questions { get; set; } = new List<Question>();
        public CompanySetting? Settings { get; set; }
    }
}

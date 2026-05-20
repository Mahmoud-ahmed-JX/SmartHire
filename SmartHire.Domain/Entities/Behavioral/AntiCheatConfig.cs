
namespace SmartHire.Domain.Entities.Behavioral
{
    public class AntiCheatConfig : BaseEntity
    {
        public Guid? AssessmentId { get; set; }
        public Guid? CampaignId { get; set; }
        public bool TimerEnforcement { get; set; } = true;
        public bool RandomizeQuestions { get; set; } = false;
        public bool RandomizeAnswers { get; set; } = false;
        public bool TabSwitchDetection { get; set; } = true;
        public bool FocusLossDetection { get; set; } = true;
        public bool TrackTimePerQuestion { get; set; } = true;
        public bool TrackAnswerChanges { get; set; } = true;
        public int MaxTabSwitches { get; set; } = 3;
        public int MaxFocusLosses { get; set; } = 5;
        public bool AutoSubmitOnViolation { get; set; } = false;
        public bool CameraDetectionEnabled { get; set; }
        public bool RequireCameraOn { get; set; }
        public int MaxCameraViolations { get; set; } = 3;
        public Assessment? Assessment { get; set; }
        public HiringCampaign? Campaign { get; set; }
    }
}

using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Behavioral
{
    public class AntiCheatConfigDto
    {
        public bool TimerEnforcement { get; set; }
        public bool RandomizeQuestions { get; set; }
        public bool RandomizeAnswers { get; set; }
        public bool TabSwitchDetection { get; set; }
        public bool FocusLossDetection { get; set; }
        public bool TrackTimePerQuestion { get; set; }
        public bool TrackAnswerChanges { get; set; }
        public int MaxTabSwitches { get; set; }
        public int MaxFocusLosses { get; set; }
        public bool AutoSubmitOnViolation { get; set; }
        public bool CameraDetectionEnabled { get; set; }
        public bool RequireCameraOn { get; set; }
        public int MaxCameraViolations { get; set; }
    }
}

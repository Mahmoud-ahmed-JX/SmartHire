import { Link } from "react-router-dom";
import { Briefcase, Clock, CheckCircle2, XCircle, Calendar, FileText, TrendingUp, AlertCircle } from "lucide-react";

type ApplicationStatus = "applied" | "under-review" | "accepted" | "rejected" | "assessment-scheduled" | "assessment-completed";

type TimelineEvent = {
  title: string;
  description: string;
  timestamp: string;
  type: "info" | "success" | "warning" | "error";
};

type Application = {
  id: number;
  jobTitle: string;
  company: string;
  location: string;
  appliedDate: string;
  status: ApplicationStatus;
  timeline: TimelineEvent[];
  assessmentScheduled?: {
    startDate: string;
    endDate: string;
  };
};

const applications: Application[] = [
  {
    id: 1,
    jobTitle: "Senior Frontend Developer",
    company: "TechCorp Inc.",
    location: "San Francisco, CA",
    appliedDate: "2026-04-20",
    status: "assessment-completed",
    timeline: [
      { title: "Application Submitted", description: "Your application was received", timestamp: "2026-04-20 10:30", type: "info" },
      { title: "Application Reviewed", description: "HR reviewed your application", timestamp: "2026-04-21 14:20", type: "info" },
      { title: "Application Accepted", description: "You've been shortlisted!", timestamp: "2026-04-21 15:00", type: "success" },
      { title: "Assessment Scheduled", description: "Assessment available from Apr 23 to Apr 25", timestamp: "2026-04-22 09:00", type: "info" },
      { title: "Assessment Completed", description: "You scored 88% - Great job!", timestamp: "2026-04-23 11:45", type: "success" },
    ],
    assessmentScheduled: {
      startDate: "2026-04-23",
      endDate: "2026-04-25",
    },
  },
  {
    id: 2,
    jobTitle: "React Developer",
    company: "StartupXYZ",
    location: "Remote",
    appliedDate: "2026-04-22",
    status: "assessment-scheduled",
    timeline: [
      { title: "Application Submitted", description: "Your application was received", timestamp: "2026-04-22 09:15", type: "info" },
      { title: "Application Reviewed", description: "HR is reviewing your profile", timestamp: "2026-04-22 16:30", type: "info" },
      { title: "Application Accepted", description: "Congratulations! You've been shortlisted", timestamp: "2026-04-23 10:00", type: "success" },
      { title: "Assessment Scheduled", description: "Complete the assessment by Apr 27", timestamp: "2026-04-23 10:30", type: "info" },
    ],
    assessmentScheduled: {
      startDate: "2026-04-23",
      endDate: "2026-04-27",
    },
  },
  {
    id: 3,
    jobTitle: "Full Stack Engineer",
    company: "InnovateLabs",
    location: "New York, NY",
    appliedDate: "2026-04-18",
    status: "under-review",
    timeline: [
      { title: "Application Submitted", description: "Your application was received", timestamp: "2026-04-18 14:20", type: "info" },
      { title: "Application Under Review", description: "HR is reviewing applications", timestamp: "2026-04-19 09:00", type: "info" },
    ],
  },
  {
    id: 4,
    jobTitle: "Backend Engineer",
    company: "DataTech Solutions",
    location: "Austin, TX",
    appliedDate: "2026-04-15",
    status: "rejected",
    timeline: [
      { title: "Application Submitted", description: "Your application was received", timestamp: "2026-04-15 11:00", type: "info" },
      { title: "Application Reviewed", description: "HR reviewed your application", timestamp: "2026-04-16 13:20", type: "info" },
      { title: "Application Not Selected", description: "Thank you for your interest", timestamp: "2026-04-17 10:00", type: "error" },
    ],
  },
];

const getStatusConfig = (status: ApplicationStatus) => {
  const configs = {
    "applied": { label: "Applied", icon: FileText, color: "blue", bgColor: "bg-blue-50", textColor: "text-blue-700", borderColor: "border-blue-200" },
    "under-review": { label: "Under Review", icon: Clock, color: "amber", bgColor: "bg-amber-50", textColor: "text-amber-700", borderColor: "border-amber-200" },
    "accepted": { label: "Accepted", icon: CheckCircle2, color: "green", bgColor: "bg-green-50", textColor: "text-green-700", borderColor: "border-green-200" },
    "rejected": { label: "Not Selected", icon: XCircle, color: "red", bgColor: "bg-red-50", textColor: "text-red-700", borderColor: "border-red-200" },
    "assessment-scheduled": { label: "Assessment Scheduled", icon: Calendar, color: "purple", bgColor: "bg-purple-50", textColor: "text-purple-700", borderColor: "border-purple-200" },
    "assessment-completed": { label: "Assessment Completed", icon: TrendingUp, color: "indigo", bgColor: "bg-indigo-50", textColor: "text-indigo-700", borderColor: "border-indigo-200" },
  };
  return configs[status];
};

export default function MyApplications() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl text-zinc-900">My Applications</h1>
        <p className="text-sm sm:text-base text-zinc-600 mt-1">Track the status of your job applications</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6 sm:mb-8">
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="text-2xl sm:text-3xl text-zinc-900 mb-1">4</div>
          <div className="text-xs sm:text-sm text-zinc-600">Total Applications</div>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="text-2xl sm:text-3xl text-amber-600 mb-1">1</div>
          <div className="text-xs sm:text-sm text-zinc-600">Under Review</div>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="text-2xl sm:text-3xl text-green-600 mb-1">2</div>
          <div className="text-xs sm:text-sm text-zinc-600">Accepted</div>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <div className="text-2xl sm:text-3xl text-purple-600 mb-1">1</div>
          <div className="text-xs sm:text-sm text-zinc-600">Pending Assessment</div>
        </div>
      </div>

      {/* Applications List */}
      <div className="space-y-4 sm:space-y-6">
        {applications.map((app) => {
          const statusConfig = getStatusConfig(app.status);
          const StatusIcon = statusConfig.icon;

          return (
            <div key={app.id} className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
              {/* Header */}
              <div className="p-4 sm:p-6 border-b border-zinc-200">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-2">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Briefcase className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base sm:text-lg text-zinc-900 mb-1">{app.jobTitle}</h3>
                        <p className="text-sm text-zinc-600">{app.company} • {app.location}</p>
                        <p className="text-xs text-zinc-500 mt-1">Applied on {app.appliedDate}</p>
                      </div>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${statusConfig.bgColor} ${statusConfig.borderColor}`}>
                    <StatusIcon className={`w-5 h-5 ${statusConfig.textColor}`} />
                    <span className={`text-sm font-medium ${statusConfig.textColor}`}>
                      {statusConfig.label}
                    </span>
                  </div>
                </div>

                {/* Assessment Info */}
                {app.status === "assessment-scheduled" && app.assessmentScheduled && (
                  <div className="mt-4 p-3 bg-purple-50 border border-purple-200 rounded-lg flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-purple-600" />
                      <span className="text-sm text-purple-900">
                        Assessment available until {app.assessmentScheduled.endDate}
                      </span>
                    </div>
                    <Link
                      to={`/candidate/assessment/${app.id}`}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm"
                    >
                      Start Assessment
                    </Link>
                  </div>
                )}
              </div>

              {/* Timeline */}
              <div className="p-4 sm:p-6 bg-zinc-50">
                <h4 className="text-sm font-medium text-zinc-900 mb-4">Application Timeline</h4>
                <div className="space-y-4">
                  {app.timeline.map((event, index) => (
                    <div key={index} className="flex gap-4">
                      {/* Timeline Line */}
                      <div className="flex flex-col items-center">
                        <div className={`w-2 h-2 rounded-full ${
                          event.type === "success" ? "bg-green-600" :
                          event.type === "error" ? "bg-red-600" :
                          event.type === "warning" ? "bg-amber-600" :
                          "bg-blue-600"
                        }`} />
                        {index < app.timeline.length - 1 && (
                          <div className="w-0.5 h-full bg-zinc-200 mt-1 min-h-[40px]" />
                        )}
                      </div>

                      {/* Event Content */}
                      <div className="flex-1 pb-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h5 className="text-sm text-zinc-900 font-medium">{event.title}</h5>
                            <p className="text-xs text-zinc-600 mt-1">{event.description}</p>
                          </div>
                          <span className="text-xs text-zinc-500 whitespace-nowrap">{event.timestamp}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Edit, Users, TrendingUp, Clock, Target, Settings, FileText, Calendar, Bell, CheckCircle2, XCircle, Plus, X } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { useToast } from "../../components/Toast";

const statusData = [
  { name: "Qualified", value: 18, color: "#22c55e" },
  { name: "Under Review", value: 34, color: "#f59e0b" },
  { name: "Rejected", value: 72, color: "#ef4444" },
];

export default function CampaignDetails() {
  const { showToast } = useToast();
  const hasLinkedAssessment = true;
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  const handleNotifyApplicants = () => {
    showToast("Assessment notifications sent to 34 applicants!", "success");
  };

  const handleScheduleAssessment = (scheduleData: { startDate: string; endDate: string; startTime: string; endTime: string }) => {
    setShowScheduleModal(false);
    showToast("Assessment schedule updated successfully!", "success");
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <Link to="/hr/campaigns" className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4 text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to Campaigns
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl text-zinc-900">Senior Frontend Developer</h1>
            <p className="text-sm sm:text-base text-zinc-600 mt-1">Engineering • Posted on March 15, 2026</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors text-sm">
              <Edit className="w-4 h-4" />
              <span className="hidden sm:inline">Edit Campaign</span>
            </button>
          </div>
        </div>
      </div>

      {/* Assessment Section */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4 sm:p-6 mb-6 sm:mb-8">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg text-zinc-900 mb-1">Assessment Configuration</h2>
              <p className="text-xs sm:text-sm text-zinc-600">
                {hasLinkedAssessment
                  ? "Assessment is linked and active for this campaign"
                  : "No assessment linked to this campaign yet"}
              </p>
            </div>
          </div>
          {hasLinkedAssessment ? (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span className="text-sm text-green-700">Active</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <XCircle className="w-5 h-5 text-zinc-400" />
              <span className="text-sm text-zinc-600">Not Configured</span>
            </div>
          )}
        </div>

        {hasLinkedAssessment ? (
          <div className="bg-white rounded-lg p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-200">
              <div>
                <div className="text-sm text-zinc-600 mb-1">Linked Assessment</div>
                <Link
                  to="/hr/assessments/1"
                  className="text-base text-blue-600 hover:text-blue-700 flex items-center gap-2"
                >
                  Frontend Developer Assessment
                  <Settings className="w-4 h-4" />
                </Link>
              </div>
              <button className="px-4 py-2 text-sm border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap">
                Change Assessment
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <div className="text-xs text-zinc-600 mb-1">Questions</div>
                <div className="text-lg text-zinc-900">45</div>
              </div>
              <div>
                <div className="text-xs text-zinc-600 mb-1">Duration</div>
                <div className="text-lg text-zinc-900">90 min</div>
              </div>
              <div>
                <div className="text-xs text-zinc-600 mb-1">Attempts Allowed</div>
                <div className="text-lg text-zinc-900">1</div>
              </div>
              <div>
                <div className="text-xs text-zinc-600 mb-1">Completion Rate</div>
                <div className="text-lg text-zinc-900">87%</div>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-200 flex flex-col sm:flex-row gap-3">
              <div className="flex items-center gap-2 text-sm text-zinc-700">
                <Calendar className="w-4 h-4 text-zinc-500" />
                <span>Available: Immediately after application</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-zinc-700">
                <Clock className="w-4 h-4 text-zinc-500" />
                <span>Deadline: April 30, 2026</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <Link
                to="/hr/assessments/1/edit"
                className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                <Edit className="w-4 h-4" />
                Edit Assessment
              </Link>
              <button
                onClick={() => setShowScheduleModal(true)}
                className="flex items-center justify-center gap-2 px-4 py-2 border border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 transition-colors text-sm"
              >
                <Calendar className="w-4 h-4" />
                Schedule
              </button>
              <button
                onClick={handleNotifyApplicants}
                className="flex items-center justify-center gap-2 px-4 py-2 border border-green-300 text-green-700 rounded-lg hover:bg-green-50 transition-colors text-sm"
              >
                <Bell className="w-4 h-4" />
                Notify Applicants
              </button>
              <button className="flex items-center justify-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-sm">
                <Settings className="w-4 h-4" />
                Configure Rules
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg p-6 text-center">
            <p className="text-sm text-zinc-600 mb-4">
              Link an existing assessment or create a new one to evaluate candidates for this campaign.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                <FileText className="w-4 h-4" />
                Select from Library
              </button>
              <Link
                to="/hr/assessments/create"
                className="flex items-center gap-2 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors text-sm"
              >
                <Plus className="w-4 h-4" />
                Create New Assessment
              </Link>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">124</div>
          <div className="text-sm text-zinc-600">Total Applicants</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">18</div>
          <div className="text-sm text-zinc-600">Qualified</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">34</div>
          <div className="text-sm text-zinc-600">Under Review</div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-indigo-600" />
            </div>
          </div>
          <div className="text-3xl text-zinc-900 mb-1">14.5%</div>
          <div className="text-sm text-zinc-600">Pass Rate</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="lg:col-span-2 bg-white p-4 sm:p-6 rounded-xl border border-zinc-200">
          <h2 className="text-lg text-zinc-900 mb-6">Job Description</h2>
          <div className="space-y-4 text-sm text-zinc-700">
            <p>
              We are seeking an experienced Senior Frontend Developer to join our dynamic engineering team. The ideal
              candidate will have a strong background in modern web technologies and a passion for creating exceptional
              user experiences.
            </p>

            <div>
              <h3 className="text-zinc-900 mb-2">Key Responsibilities:</h3>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Design and implement user-facing features using React and TypeScript</li>
                <li>Collaborate with designers and backend engineers to deliver high-quality products</li>
                <li>Optimize applications for maximum speed and scalability</li>
                <li>Mentor junior developers and conduct code reviews</li>
              </ul>
            </div>

            <div>
              <h3 className="text-zinc-900 mb-2">Requirements:</h3>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>5+ years of experience with modern JavaScript frameworks (React preferred)</li>
                <li>Strong proficiency in TypeScript, HTML, and CSS</li>
                <li>Experience with state management (Redux, Zustand, etc.)</li>
                <li>Understanding of RESTful APIs and asynchronous programming</li>
                <li>Excellent problem-solving and communication skills</li>
              </ul>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-zinc-200 grid grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-zinc-600 mb-1">Location</div>
              <div className="text-sm text-zinc-900">San Francisco, CA (Hybrid)</div>
            </div>
            <div>
              <div className="text-sm text-zinc-600 mb-1">Employment Type</div>
              <div className="text-sm text-zinc-900">Full-time</div>
            </div>
            <div>
              <div className="text-sm text-zinc-600 mb-1">Salary Range</div>
              <div className="text-sm text-zinc-900">$120,000 - $160,000</div>
            </div>
            <div>
              <div className="text-sm text-zinc-600 mb-1">Deadline</div>
              <div className="text-sm text-zinc-900">April 30, 2026</div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Applicant Status</h2>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  key="status-pie"
                  id="status-pie"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-4">
              {statusData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-zinc-700">{item.name}</span>
                  </div>
                  <span className="text-zinc-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <Link
                to="/hr/campaigns/1/applicants"
                className="block px-4 py-2 bg-blue-600 text-white text-center rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                View All Applicants
              </Link>
              <Link
                to="/hr/campaigns/1/shortlist"
                className="block px-4 py-2 border border-zinc-300 text-zinc-700 text-center rounded-lg hover:bg-zinc-50 transition-colors text-sm"
              >
                View Shortlist
              </Link>
              <Link
                to="/hr/campaigns/1/compare"
                className="block px-4 py-2 border border-zinc-300 text-zinc-700 text-center rounded-lg hover:bg-zinc-50 transition-colors text-sm"
              >
                Compare Candidates
              </Link>
              <Link
                to="/hr/campaigns/1/thresholds"
                className="block px-4 py-2 border border-zinc-300 text-zinc-700 text-center rounded-lg hover:bg-zinc-50 transition-colors text-sm"
              >
                Configure Thresholds
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Assessment Modal */}
      {showScheduleModal && (
        <ScheduleAssessmentModal
          onClose={() => setShowScheduleModal(false)}
          onSchedule={handleScheduleAssessment}
        />
      )}
    </div>
  );
}

// Schedule Assessment Modal Component
function ScheduleAssessmentModal({
  onClose,
  onSchedule,
}: {
  onClose: () => void;
  onSchedule: (data: { startDate: string; endDate: string; startTime: string; endTime: string }) => void;
}) {
  const [startDate, setStartDate] = useState("2026-04-23");
  const [endDate, setEndDate] = useState("2026-04-30");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("18:00");

  const handleSchedule = () => {
    onSchedule({ startDate, endDate, startTime, endTime });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full">
        <div className="p-6 border-b border-zinc-200 flex items-center justify-between">
          <div>
            <h2 className="text-xl text-zinc-900">Schedule Assessment</h2>
            <p className="text-sm text-zinc-600 mt-1">Set when candidates can take this assessment</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-zinc-700 mb-2">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm text-zinc-700 mb-2">Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-zinc-700 mb-2">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm text-zinc-700 mb-2">End Time</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-900">
              <strong>Note:</strong> Candidates will only be able to start the assessment between{" "}
              <strong>{startDate} {startTime}</strong> and <strong>{endDate} {endTime}</strong>.
            </p>
          </div>
        </div>

        <div className="p-6 border-t border-zinc-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSchedule}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Save Schedule
          </button>
        </div>
      </div>
    </div>
  );
}

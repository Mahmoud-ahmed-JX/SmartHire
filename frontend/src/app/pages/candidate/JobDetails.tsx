import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, Briefcase, DollarSign, Users, Clock, Building2, Bookmark, FileText, CheckCircle2, Upload, X, Eye } from "lucide-react";
import { useToast } from "../../components/Toast";

export default function JobDetails() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [selectedCV, setSelectedCV] = useState<string | null>("cv-1");

  // Mock CVs from profile
  const savedCVs = [
    { id: "cv-1", name: "Resume_Frontend_Developer.pdf", uploadDate: "2026-04-10", size: "245 KB" },
    { id: "cv-2", name: "Resume_General.pdf", uploadDate: "2026-03-15", size: "198 KB" },
  ];

  const handleApply = () => {
    if (!selectedCV && savedCVs.length > 0) {
      showToast("Please select a CV to submit with your application", "error");
      return;
    }

    // Simulate application submission
    setShowApplyModal(false);
    setShowSuccessModal(true);
    showToast("Application submitted successfully!", "success");
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    navigate("/candidate/applications");
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <Link to="/candidate/jobs" className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4 text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to Jobs
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl text-zinc-900">Senior Frontend Developer</h1>
            <p className="text-base sm:text-lg text-zinc-600 mt-1">TechCorp Inc.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors">
              <Bookmark className="w-5 h-5 text-zinc-600" />
            </button>
            <button
              onClick={() => setShowApplyModal(true)}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base"
            >
              Apply Now
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-zinc-200">
              <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg text-zinc-900 mb-1">TechCorp Inc.</h2>
                <p className="text-sm text-zinc-600">Leading technology solutions provider</p>
              </div>
              <span className="px-3 py-1 bg-green-50 text-green-700 text-sm rounded">95% match</span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-zinc-400 mt-0.5" />
                <div>
                  <div className="text-sm text-zinc-600">Location</div>
                  <div className="text-sm text-zinc-900">San Francisco, CA</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Briefcase className="w-5 h-5 text-zinc-400 mt-0.5" />
                <div>
                  <div className="text-sm text-zinc-600">Employment Type</div>
                  <div className="text-sm text-zinc-900">Full-time (Hybrid)</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <DollarSign className="w-5 h-5 text-zinc-400 mt-0.5" />
                <div>
                  <div className="text-sm text-zinc-600">Salary Range</div>
                  <div className="text-sm text-zinc-900">$120,000 - $160,000</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-zinc-400 mt-0.5" />
                <div>
                  <div className="text-sm text-zinc-600">Posted</div>
                  <div className="text-sm text-zinc-900">2 days ago</div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-zinc-200">
              <h3 className="text-lg text-zinc-900 mb-4">Job Description</h3>
              <div className="space-y-4 text-sm text-zinc-700">
                <p>
                  We are seeking an experienced Senior Frontend Developer to join our dynamic engineering team. The ideal
                  candidate will have a strong background in modern web technologies and a passion for creating exceptional
                  user experiences.
                </p>

                <div>
                  <h4 className="text-zinc-900 mb-2">Key Responsibilities:</h4>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li>Design and implement user-facing features using React and TypeScript</li>
                    <li>Collaborate with designers and backend engineers to deliver high-quality products</li>
                    <li>Optimize applications for maximum speed and scalability</li>
                    <li>Mentor junior developers and conduct code reviews</li>
                    <li>Participate in architectural decisions and technical planning</li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-zinc-900 mb-2">Requirements:</h4>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li>5+ years of experience with modern JavaScript frameworks (React preferred)</li>
                    <li>Strong proficiency in TypeScript, HTML, and CSS</li>
                    <li>Experience with state management (Redux, Zustand, etc.)</li>
                    <li>Understanding of RESTful APIs and asynchronous programming</li>
                    <li>Excellent problem-solving and communication skills</li>
                    <li>Bachelor's degree in Computer Science or equivalent experience</li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-zinc-900 mb-2">Nice to Have:</h4>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li>Experience with Next.js or similar frameworks</li>
                    <li>Knowledge of GraphQL</li>
                    <li>Familiarity with testing frameworks (Jest, React Testing Library)</li>
                    <li>UI/UX design skills</li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-zinc-900 mb-2">Benefits:</h4>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li>Competitive salary and equity package</li>
                    <li>Comprehensive health, dental, and vision insurance</li>
                    <li>401(k) with company matching</li>
                    <li>Flexible work arrangements</li>
                    <li>Professional development budget</li>
                    <li>Unlimited PTO policy</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h3 className="text-lg text-zinc-900 mb-4">About TechCorp Inc.</h3>
            <p className="text-sm text-zinc-700 mb-4">
              TechCorp Inc. is a leading technology solutions provider focused on delivering innovative products that help
              businesses thrive in the digital age. Founded in 2010, we've grown to a team of 500+ talented individuals
              across multiple offices worldwide.
            </p>
            <div className="flex items-center gap-6 text-sm">
              <div>
                <div className="text-zinc-600">Company Size</div>
                <div className="text-zinc-900">500-1000 employees</div>
              </div>
              <div>
                <div className="text-zinc-600">Industry</div>
                <div className="text-zinc-900">Technology</div>
              </div>
              <div>
                <div className="text-zinc-600">Founded</div>
                <div className="text-zinc-900">2010</div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h3 className="text-lg text-zinc-900 mb-4">Application Requirements</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <div className="w-2 h-2 bg-green-600 rounded-full" />
                </div>
                <span className="text-zinc-700">Complete profile</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <div className="w-2 h-2 bg-green-600 rounded-full" />
                </div>
                <span className="text-zinc-700">Upload resume</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="w-5 h-5 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <div className="w-2 h-2 bg-amber-600 rounded-full" />
                </div>
                <span className="text-zinc-700">Complete assessment (45 min)</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="w-5 h-5 bg-zinc-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <div className="w-2 h-2 bg-zinc-400 rounded-full" />
                </div>
                <span className="text-zinc-700">Cover letter (optional)</span>
              </div>
            </div>

            <button
              onClick={() => setShowApplyModal(true)}
              className="block w-full mt-6 px-4 py-2.5 bg-blue-600 text-white text-center rounded-lg hover:bg-blue-700 transition-colors"
            >
              Start Application
            </button>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h3 className="text-lg text-zinc-900 mb-4">Your Match Score</h3>
            <div className="text-center mb-4">
              <div className="text-4xl text-zinc-900 mb-2">95%</div>
              <div className="text-sm text-zinc-600">Excellent match for this role</div>
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-zinc-600">Skills</span>
                  <span className="text-zinc-900">98%</span>
                </div>
                <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                  <div className="h-full bg-green-600 rounded-full" style={{ width: "98%" }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-zinc-600">Experience</span>
                  <span className="text-zinc-900">92%</span>
                </div>
                <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                  <div className="h-full bg-green-600 rounded-full" style={{ width: "92%" }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-zinc-600">Education</span>
                  <span className="text-zinc-900">95%</span>
                </div>
                <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                  <div className="h-full bg-green-600 rounded-full" style={{ width: "95%" }} />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <div className="flex items-center gap-3 mb-4">
              <Users className="w-5 h-5 text-zinc-600" />
              <h3 className="text-lg text-zinc-900">Application Stats</h3>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-zinc-600">Total Applicants</span>
                <span className="text-zinc-900">124</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-600">Your Position</span>
                <span className="text-green-600">Top 10%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-600">Avg Response Time</span>
                <span className="text-zinc-900">3-5 days</span>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl">
            <h4 className="text-sm text-amber-900 mb-2">Practice First?</h4>
            <p className="text-xs text-amber-700 mb-3">
              Take a practice assessment to prepare for this application
            </p>
            <Link
              to="/candidate/practice"
              className="block text-xs bg-amber-600 text-white px-3 py-1.5 rounded hover:bg-amber-700 text-center"
            >
              Practice Mode
            </Link>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-zinc-200 flex items-center justify-between">
              <div>
                <h2 className="text-xl text-zinc-900">Apply to Senior Frontend Developer</h2>
                <p className="text-sm text-zinc-600 mt-1">TechCorp Inc.</p>
              </div>
              <button
                onClick={() => setShowApplyModal(false)}
                className="p-2 hover:bg-zinc-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Profile Confirmation */}
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <h3 className="text-sm text-green-900 font-medium">Profile Complete</h3>
                    <p className="text-xs text-green-700 mt-1">
                      Your profile information will be shared with TechCorp Inc.
                    </p>
                  </div>
                </div>
              </div>

              {/* CV Selection */}
              <div>
                <h3 className="text-sm text-zinc-900 font-medium mb-3">Select Resume/CV</h3>
                {savedCVs.length > 0 ? (
                  <div className="space-y-2">
                    {savedCVs.map((cv) => (
                      <label
                        key={cv.id}
                        className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          selectedCV === cv.id
                            ? "border-blue-500 bg-blue-50"
                            : "border-zinc-200 hover:border-zinc-300"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="cv"
                            value={cv.id}
                            checked={selectedCV === cv.id}
                            onChange={(e) => setSelectedCV(e.target.value)}
                            className="w-4 h-4"
                          />
                          <FileText className="w-5 h-5 text-blue-600" />
                          <div className="flex-1">
                            <p className="text-sm text-zinc-900 font-medium">{cv.name}</p>
                            <p className="text-xs text-zinc-600">
                              Uploaded {cv.uploadDate} • {cv.size}
                            </p>
                          </div>
                          <button className="p-2 hover:bg-zinc-100 rounded-lg">
                            <Eye className="w-4 h-4 text-zinc-600" />
                          </button>
                        </div>
                      </label>
                    ))}
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-zinc-300 rounded-lg p-8 text-center">
                    <Upload className="w-8 h-8 text-zinc-400 mx-auto mb-3" />
                    <p className="text-sm text-zinc-600 mb-2">No CV uploaded yet</p>
                    <Link
                      to="/candidate/profile"
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      Upload CV in Profile
                    </Link>
                  </div>
                )}
              </div>

              {/* Cover Letter (Optional) */}
              <div>
                <label className="block text-sm text-zinc-900 font-medium mb-2">
                  Cover Letter <span className="text-zinc-500 font-normal">(Optional)</span>
                </label>
                <textarea
                  rows={4}
                  placeholder="Why are you interested in this position?"
                  className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Info */}
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-900">
                  <strong>Note:</strong> After you apply, HR will review your application. If selected, you'll
                  receive an assessment invitation.
                </p>
              </div>
            </div>

            <div className="p-6 border-t border-zinc-200 flex justify-end gap-3">
              <button
                onClick={() => setShowApplyModal(false)}
                className="px-4 py-2 text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                onClick={handleApply}
                disabled={!selectedCV}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Application
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl text-zinc-900 mb-2">Application Submitted!</h2>
            <p className="text-zinc-600 mb-6">
              Your application for <strong>Senior Frontend Developer</strong> at <strong>TechCorp Inc.</strong> has been submitted successfully.
            </p>
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-6 text-left">
              <h3 className="text-sm text-blue-900 font-medium mb-2">What happens next?</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• HR will review your application</li>
                <li>• You'll be notified of their decision</li>
                <li>• If selected, you'll receive an assessment invitation</li>
              </ul>
            </div>
            <button
              onClick={handleSuccessClose}
              className="w-full px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              View My Applications
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

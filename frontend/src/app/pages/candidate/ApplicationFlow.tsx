import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Upload, CheckCircle2 } from "lucide-react";

export default function ApplicationFlow() {
  const [step, setStep] = useState(1);

  return (
    <div className="p-8">
      <div className="mb-8">
        <Link to="/candidate/jobs/1" className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Job
        </Link>
        <div>
          <h1 className="text-2xl text-zinc-900">Apply to TechCorp Inc.</h1>
          <p className="text-zinc-600 mt-1">Senior Frontend Developer</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-zinc-200">
          <div className="space-y-3">
            <div
              className={`flex items-center gap-3 p-3 rounded-lg ${
                step === 1 ? "bg-blue-50" : step > 1 ? "bg-green-50" : "bg-zinc-50"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  step === 1
                    ? "bg-blue-600 text-white"
                    : step > 1
                    ? "bg-green-600 text-white"
                    : "bg-zinc-200 text-zinc-600"
                }`}
              >
                {step > 1 ? <CheckCircle2 className="w-5 h-5" /> : "1"}
              </div>
              <div>
                <div className="text-sm text-zinc-900">Review Profile</div>
                <div className="text-xs text-zinc-600">Verify your information</div>
              </div>
            </div>

            <div
              className={`flex items-center gap-3 p-3 rounded-lg ${
                step === 2 ? "bg-blue-50" : step > 2 ? "bg-green-50" : "bg-zinc-50"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  step === 2
                    ? "bg-blue-600 text-white"
                    : step > 2
                    ? "bg-green-600 text-white"
                    : "bg-zinc-200 text-zinc-600"
                }`}
              >
                {step > 2 ? <CheckCircle2 className="w-5 h-5" /> : "2"}
              </div>
              <div>
                <div className="text-sm text-zinc-900">Upload Documents</div>
                <div className="text-xs text-zinc-600">Resume & cover letter</div>
              </div>
            </div>

            <div
              className={`flex items-center gap-3 p-3 rounded-lg ${
                step === 3 ? "bg-blue-50" : step > 3 ? "bg-green-50" : "bg-zinc-50"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  step === 3
                    ? "bg-blue-600 text-white"
                    : step > 3
                    ? "bg-green-600 text-white"
                    : "bg-zinc-200 text-zinc-600"
                }`}
              >
                {step > 3 ? <CheckCircle2 className="w-5 h-5" /> : "3"}
              </div>
              <div>
                <div className="text-sm text-zinc-900">Take Assessment</div>
                <div className="text-xs text-zinc-600">45 minute test</div>
              </div>
            </div>

            <div
              className={`flex items-center gap-3 p-3 rounded-lg ${
                step === 4 ? "bg-blue-50" : "bg-zinc-50"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  step === 4 ? "bg-blue-600 text-white" : "bg-zinc-200 text-zinc-600"
                }`}
              >
                4
              </div>
              <div>
                <div className="text-sm text-zinc-900">Submit</div>
                <div className="text-xs text-zinc-600">Final review</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-3 bg-white p-8 rounded-xl border border-zinc-200">
          {step === 1 && (
            <div>
              <h2 className="text-xl text-zinc-900 mb-6">Review Your Profile</h2>
              <div className="space-y-6">
                <div className="p-4 border border-zinc-200 rounded-lg">
                  <h3 className="text-sm text-zinc-900 mb-3">Personal Information</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-zinc-600">Name</div>
                      <div className="text-zinc-900">Alex Morgan</div>
                    </div>
                    <div>
                      <div className="text-zinc-600">Email</div>
                      <div className="text-zinc-900">alex.morgan@email.com</div>
                    </div>
                    <div>
                      <div className="text-zinc-600">Phone</div>
                      <div className="text-zinc-900">+1 (555) 123-4567</div>
                    </div>
                    <div>
                      <div className="text-zinc-600">Location</div>
                      <div className="text-zinc-900">San Francisco, CA</div>
                    </div>
                  </div>
                  <Link to="/candidate/profile" className="text-xs text-blue-600 hover:text-blue-700 mt-3 inline-block">
                    Edit profile
                  </Link>
                </div>

                <div className="p-4 border border-zinc-200 rounded-lg">
                  <h3 className="text-sm text-zinc-900 mb-3">Experience</h3>
                  <div className="space-y-3">
                    <div className="text-sm">
                      <div className="text-zinc-900">Senior Frontend Developer</div>
                      <div className="text-zinc-600">TechStart Inc. • 2022 - Present</div>
                    </div>
                    <div className="text-sm">
                      <div className="text-zinc-900">Frontend Developer</div>
                      <div className="text-zinc-600">DigitalCo • 2020 - 2022</div>
                    </div>
                  </div>
                </div>

                <div className="p-4 border border-zinc-200 rounded-lg">
                  <h3 className="text-sm text-zinc-900 mb-3">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">React</span>
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">TypeScript</span>
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">Next.js</span>
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">Node.js</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-xl text-zinc-900 mb-6">Upload Documents</h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm text-zinc-700 mb-3">Resume (Required)</label>
                  <div className="border-2 border-dashed border-zinc-300 rounded-lg p-8 text-center hover:bg-zinc-50 transition-colors cursor-pointer">
                    <Upload className="w-8 h-8 text-zinc-400 mx-auto mb-3" />
                    <div className="text-sm text-zinc-900 mb-1">Click to upload or drag and drop</div>
                    <div className="text-xs text-zinc-600">PDF, DOC, DOCX (max 5MB)</div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-zinc-700 mb-3">Cover Letter (Optional)</label>
                  <textarea
                    rows={8}
                    placeholder="Tell us why you're interested in this position..."
                    className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-xl text-zinc-900 mb-6">Complete Assessment</h2>
              <div className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 p-6 rounded-lg">
                  <h3 className="text-lg text-blue-900 mb-3">Assessment Overview</h3>
                  <div className="space-y-2 text-sm text-blue-700">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
                      <span>Duration: 45 minutes</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
                      <span>5 sections: Technical skills, Problem solving, Soft skills</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
                      <span>You can pause and resume once</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
                      <span>Make sure you have a stable internet connection</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 border border-zinc-200 rounded-lg">
                  <h3 className="text-sm text-zinc-900 mb-4">Assessment Sections</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-zinc-700">React & Component Design</span>
                      <span className="text-zinc-600">15 min</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-zinc-700">TypeScript & Type Safety</span>
                      <span className="text-zinc-600">12 min</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-zinc-700">State Management</span>
                      <span className="text-zinc-600">10 min</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-zinc-700">Problem Solving</span>
                      <span className="text-zinc-600">8 min</span>
                    </div>
                  </div>
                </div>

                <Link
                  to="/candidate/assessment/1"
                  className="block px-6 py-3 bg-blue-600 text-white text-center rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Start Assessment
                </Link>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl text-zinc-900 mb-3">Application Complete!</h2>
              <p className="text-zinc-600 mb-8">
                Your application has been submitted successfully. You'll hear back from the company within 3-5 business days.
              </p>
              <div className="flex items-center justify-center gap-4">
                <Link
                  to="/candidate/jobs"
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Browse More Jobs
                </Link>
                <Link
                  to="/candidate"
                  className="px-6 py-2.5 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors"
                >
                  Go to Dashboard
                </Link>
              </div>
            </div>
          )}

          {step < 4 && (
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-zinc-200">
              <button
                onClick={() => setStep(Math.max(1, step - 1))}
                disabled={step === 1}
                className="px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              {step < 3 ? (
                <button
                  onClick={() => setStep(Math.min(4, step + 1))}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Continue
                </button>
              ) : (
                <button
                  onClick={() => setStep(4)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Submit Application
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

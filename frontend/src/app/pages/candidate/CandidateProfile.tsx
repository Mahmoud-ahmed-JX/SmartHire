import { Mail, Phone, MapPin, Briefcase, GraduationCap, Plus, Upload, Save } from "lucide-react";

export default function CandidateProfile() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl text-zinc-900">My Profile</h1>
        <p className="text-zinc-600 mt-1">Manage your personal information and professional details</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-6">Personal Information</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">First Name</label>
                  <input
                    type="text"
                    defaultValue="Alex"
                    className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Last Name</label>
                  <input
                    type="text"
                    defaultValue="Morgan"
                    className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                    <input
                      type="email"
                      defaultValue="alex.morgan@email.com"
                      className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Phone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                    <input
                      type="tel"
                      defaultValue="+1 (555) 123-4567"
                      className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Location</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-zinc-400" />
                  <input
                    type="text"
                    defaultValue="San Francisco, CA"
                    className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Professional Summary</label>
                <textarea
                  rows={4}
                  defaultValue="Experienced frontend developer with 5+ years of expertise in React, TypeScript, and modern web technologies. Passionate about creating exceptional user experiences and building scalable applications."
                  className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg text-zinc-900">Work Experience</h2>
              <button className="flex items-center gap-2 px-3 py-1.5 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors text-sm">
                <Plus className="w-4 h-4" />
                Add Experience
              </button>
            </div>
            <div className="space-y-4">
              <div className="p-4 border border-zinc-200 rounded-lg">
                <div className="flex items-start gap-3 mb-3">
                  <Briefcase className="w-5 h-5 text-zinc-400 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="text-sm text-zinc-900">Senior Frontend Developer</h3>
                    <p className="text-sm text-zinc-600 mt-1">TechStart Inc.</p>
                    <p className="text-xs text-zinc-500 mt-1">2022 - Present • San Francisco, CA</p>
                  </div>
                </div>
                <p className="text-sm text-zinc-700 ml-8">
                  Leading frontend development for enterprise SaaS platform. Built reusable component library and improved performance by 40%.
                </p>
              </div>

              <div className="p-4 border border-zinc-200 rounded-lg">
                <div className="flex items-start gap-3 mb-3">
                  <Briefcase className="w-5 h-5 text-zinc-400 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="text-sm text-zinc-900">Frontend Developer</h3>
                    <p className="text-sm text-zinc-600 mt-1">DigitalCo</p>
                    <p className="text-xs text-zinc-500 mt-1">2020 - 2022 • Remote</p>
                  </div>
                </div>
                <p className="text-sm text-zinc-700 ml-8">
                  Developed responsive web applications using React and Redux. Collaborated with design team to implement pixel-perfect UIs.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg text-zinc-900">Education</h2>
              <button className="flex items-center gap-2 px-3 py-1.5 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors text-sm">
                <Plus className="w-4 h-4" />
                Add Education
              </button>
            </div>
            <div className="p-4 border border-zinc-200 rounded-lg">
              <div className="flex items-start gap-3">
                <GraduationCap className="w-5 h-5 text-zinc-400 mt-0.5" />
                <div>
                  <h3 className="text-sm text-zinc-900">Bachelor of Science in Computer Science</h3>
                  <p className="text-sm text-zinc-600 mt-1">University of California, Berkeley</p>
                  <p className="text-xs text-zinc-500 mt-1">2016 - 2020</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-6">Skills</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-700 mb-2">Technical Skills</label>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1.5 bg-blue-50 text-blue-700 text-sm rounded-lg">React</span>
                  <span className="px-3 py-1.5 bg-blue-50 text-blue-700 text-sm rounded-lg">TypeScript</span>
                  <span className="px-3 py-1.5 bg-blue-50 text-blue-700 text-sm rounded-lg">Next.js</span>
                  <span className="px-3 py-1.5 bg-blue-50 text-blue-700 text-sm rounded-lg">Node.js</span>
                  <span className="px-3 py-1.5 bg-blue-50 text-blue-700 text-sm rounded-lg">GraphQL</span>
                  <span className="px-3 py-1.5 bg-blue-50 text-blue-700 text-sm rounded-lg">Tailwind CSS</span>
                  <button className="px-3 py-1.5 border border-zinc-300 text-zinc-700 text-sm rounded-lg hover:bg-zinc-50">
                    + Add Skill
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Save className="w-4 h-4" />
              Save Changes
            </button>
            <button className="px-6 py-2.5 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 transition-colors">
              Cancel
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl text-white">AM</span>
            </div>
            <div className="text-center">
              <h3 className="text-lg text-zinc-900 mb-1">Alex Morgan</h3>
              <p className="text-sm text-zinc-600">Senior Frontend Developer</p>
            </div>
            <button className="w-full mt-4 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 text-sm transition-colors">
              Change Photo
            </button>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h3 className="text-sm text-zinc-900 mb-4">Profile Completion</h3>
            <div className="mb-3">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-zinc-600">Progress</span>
                <span className="text-zinc-900">85%</span>
              </div>
              <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full" style={{ width: "85%" }} />
              </div>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 text-green-600">
                <div className="w-1.5 h-1.5 bg-green-600 rounded-full" />
                <span>Basic info completed</span>
              </div>
              <div className="flex items-center gap-2 text-green-600">
                <div className="w-1.5 h-1.5 bg-green-600 rounded-full" />
                <span>Work experience added</span>
              </div>
              <div className="flex items-center gap-2 text-green-600">
                <div className="w-1.5 h-1.5 bg-green-600 rounded-full" />
                <span>Skills listed</span>
              </div>
              <div className="flex items-center gap-2 text-amber-600">
                <div className="w-1.5 h-1.5 bg-amber-600 rounded-full" />
                <span>Resume upload pending</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h3 className="text-sm text-zinc-900 mb-4">Resume</h3>
            <button className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors">
              <Upload className="w-5 h-5 text-zinc-400" />
              <div className="text-left">
                <div className="text-sm text-zinc-900">Upload Resume</div>
                <div className="text-xs text-zinc-600">PDF, DOC (max 5MB)</div>
              </div>
            </button>
          </div>

          <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl">
            <h4 className="text-sm text-blue-900 mb-2">Boost Your Profile</h4>
            <p className="text-xs text-blue-700 mb-3">
              Complete your profile to increase visibility to employers by 3x
            </p>
            <button className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 w-full">
              Complete Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

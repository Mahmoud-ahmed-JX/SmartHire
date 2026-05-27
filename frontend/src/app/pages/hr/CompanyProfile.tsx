import { Building2, Mail, Globe, MapPin, Users, Save } from "lucide-react";

export default function CompanyProfile() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl text-zinc-900">Company Profile</h1>
        <p className="text-zinc-600 mt-1">Manage your company information and settings</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-6">Basic Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-700 mb-2">Company Name</label>
                <input
                  type="text"
                  defaultValue="TechCorp Inc."
                  className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Industry</label>
                  <select className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option>Technology</option>
                    <option>Finance</option>
                    <option>Healthcare</option>
                    <option>Education</option>
                    <option>Retail</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Company Size</label>
                  <select className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option>1-10 employees</option>
                    <option>11-50 employees</option>
                    <option>51-200 employees</option>
                    <option>201-500 employees</option>
                    <option>500+ employees</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Description</label>
                <textarea
                  rows={4}
                  defaultValue="We are a leading technology company focused on innovative solutions for modern businesses."
                  className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-6">Contact Information</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                    <input
                      type="email"
                      defaultValue="contact@techcorp.com"
                      className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Website</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                    <input
                      type="url"
                      defaultValue="https://techcorp.com"
                      className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Address</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-zinc-400" />
                  <textarea
                    rows={2}
                    defaultValue="123 Tech Street, San Francisco, CA 94105"
                    className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h2 className="text-lg text-zinc-900 mb-6">Hiring Preferences</h2>
            <div className="space-y-4">
              <label className="flex items-center gap-3">
                <input type="checkbox" defaultChecked className="rounded" />
                <div>
                  <div className="text-sm text-zinc-900">Enable automatic candidate ranking</div>
                  <div className="text-xs text-zinc-600">Automatically rank candidates based on assessment scores</div>
                </div>
              </label>

              <label className="flex items-center gap-3">
                <input type="checkbox" defaultChecked className="rounded" />
                <div>
                  <div className="text-sm text-zinc-900">Send notifications for new applicants</div>
                  <div className="text-xs text-zinc-600">Get email alerts when candidates apply</div>
                </div>
              </label>

              <label className="flex items-center gap-3">
                <input type="checkbox" className="rounded" />
                <div>
                  <div className="text-sm text-zinc-900">Require cover letter</div>
                  <div className="text-xs text-zinc-600">Make cover letters mandatory for all applications</div>
                </div>
              </label>

              <label className="flex items-center gap-3">
                <input type="checkbox" defaultChecked className="rounded" />
                <div>
                  <div className="text-sm text-zinc-900">Enable behavioral monitoring</div>
                  <div className="text-xs text-zinc-600">Track candidate behavior during assessments</div>
                </div>
              </label>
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
            <div className="w-20 h-20 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-10 h-10 text-white" />
            </div>
            <div className="text-center">
              <h3 className="text-lg text-zinc-900 mb-1">TechCorp Inc.</h3>
              <p className="text-sm text-zinc-600">Technology</p>
            </div>
            <button className="w-full mt-4 px-4 py-2 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 text-sm transition-colors">
              Change Logo
            </button>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h3 className="text-sm text-zinc-900 mb-4">Account Statistics</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-zinc-100">
                <span className="text-sm text-zinc-600">Active Campaigns</span>
                <span className="text-sm text-zinc-900">24</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-zinc-100">
                <span className="text-sm text-zinc-600">Total Applicants</span>
                <span className="text-sm text-zinc-900">1,247</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-zinc-100">
                <span className="text-sm text-zinc-600">Assessments Created</span>
                <span className="text-sm text-zinc-900">38</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-zinc-600">Member Since</span>
                <span className="text-sm text-zinc-900">Jan 2025</span>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl">
            <div className="flex items-start gap-3">
              <Users className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-sm text-blue-900 mb-1">Upgrade to Pro</h4>
                <p className="text-xs text-blue-700 mb-3">
                  Unlock unlimited campaigns and advanced analytics
                </p>
                <button className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700">
                  Learn More
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

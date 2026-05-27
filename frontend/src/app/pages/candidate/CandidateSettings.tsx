import { Save, Bell, Lock, Globe, Mail } from "lucide-react";

export default function CandidateSettings() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl text-zinc-900">Settings</h1>
        <p className="text-zinc-600 mt-1">Manage your account preferences and notifications</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <div className="flex items-center gap-3 mb-6">
              <Bell className="w-5 h-5 text-zinc-600" />
              <h2 className="text-lg text-zinc-900">Notifications</h2>
            </div>
            <div className="space-y-4">
              <label className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-zinc-900">Email Notifications</div>
                  <div className="text-xs text-zinc-600 mt-1">Receive updates about your applications</div>
                </div>
                <input type="checkbox" defaultChecked className="toggle" />
              </label>

              <label className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-zinc-900">Job Alerts</div>
                  <div className="text-xs text-zinc-600 mt-1">Get notified about new job matches</div>
                </div>
                <input type="checkbox" defaultChecked className="toggle" />
              </label>

              <label className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-zinc-900">Assessment Reminders</div>
                  <div className="text-xs text-zinc-600 mt-1">Reminders to complete practice assessments</div>
                </div>
                <input type="checkbox" className="toggle" />
              </label>

              <label className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-zinc-900">Progress Updates</div>
                  <div className="text-xs text-zinc-600 mt-1">Weekly summary of your progress</div>
                </div>
                <input type="checkbox" defaultChecked className="toggle" />
              </label>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <div className="flex items-center gap-3 mb-6">
              <Globe className="w-5 h-5 text-zinc-600" />
              <h2 className="text-lg text-zinc-900">Preferences</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-700 mb-2">Language</label>
                <select className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option>English</option>
                  <option>Spanish</option>
                  <option>French</option>
                  <option>German</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Time Zone</label>
                <select className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option>Pacific Time (PT)</option>
                  <option>Mountain Time (MT)</option>
                  <option>Central Time (CT)</option>
                  <option>Eastern Time (ET)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Date Format</label>
                <select className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option>MM/DD/YYYY</option>
                  <option>DD/MM/YYYY</option>
                  <option>YYYY-MM-DD</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <div className="flex items-center gap-3 mb-6">
              <Lock className="w-5 h-5 text-zinc-600" />
              <h2 className="text-lg text-zinc-900">Privacy & Security</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-700 mb-2">Current Password</label>
                <input
                  type="password"
                  placeholder="Enter current password"
                  className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">New Password</label>
                <input
                  type="password"
                  placeholder="Enter new password"
                  className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Confirm New Password</label>
                <input
                  type="password"
                  placeholder="Confirm new password"
                  className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                Update Password
              </button>
            </div>

            <div className="mt-6 pt-6 border-t border-zinc-200">
              <label className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-zinc-900">Two-Factor Authentication</div>
                  <div className="text-xs text-zinc-600 mt-1">Add an extra layer of security</div>
                </div>
                <button className="px-3 py-1.5 border border-zinc-300 text-zinc-700 rounded-lg hover:bg-zinc-50 text-sm">
                  Enable
                </button>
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
            <div className="flex items-center gap-3 mb-4">
              <Mail className="w-5 h-5 text-zinc-600" />
              <h3 className="text-sm text-zinc-900">Email Preferences</h3>
            </div>
            <div className="space-y-3">
              <label className="flex items-start gap-2">
                <input type="checkbox" defaultChecked className="mt-0.5 rounded" />
                <div>
                  <div className="text-sm text-zinc-900">Daily Digest</div>
                  <div className="text-xs text-zinc-600">Summary of activity</div>
                </div>
              </label>

              <label className="flex items-start gap-2">
                <input type="checkbox" defaultChecked className="mt-0.5 rounded" />
                <div>
                  <div className="text-sm text-zinc-900">Product Updates</div>
                  <div className="text-xs text-zinc-600">New features and tips</div>
                </div>
              </label>

              <label className="flex items-start gap-2">
                <input type="checkbox" className="mt-0.5 rounded" />
                <div>
                  <div className="text-sm text-zinc-900">Marketing</div>
                  <div className="text-xs text-zinc-600">Promotions and offers</div>
                </div>
              </label>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200">
            <h3 className="text-sm text-zinc-900 mb-4">Account Information</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-zinc-100">
                <span className="text-zinc-600">Account Type</span>
                <span className="text-zinc-900">Free</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-zinc-100">
                <span className="text-zinc-600">Member Since</span>
                <span className="text-zinc-900">Jan 2026</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-zinc-600">Profile Completion</span>
                <span className="text-zinc-900">85%</span>
              </div>
            </div>
          </div>

          <div className="bg-red-50 border border-red-200 p-4 rounded-xl">
            <h4 className="text-sm text-red-900 mb-2">Danger Zone</h4>
            <p className="text-xs text-red-700 mb-3">
              Permanently delete your account and all associated data
            </p>
            <button className="text-xs bg-red-600 text-white px-3 py-1.5 rounded hover:bg-red-700 w-full">
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

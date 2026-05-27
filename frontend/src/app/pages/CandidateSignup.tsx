import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, User, Eye, EyeOff, CheckCircle2, ArrowLeft, Upload } from "lucide-react";
import { useToast } from "../components/Toast";
import { useAuth } from "../../context/AuthContext";
import { authApi } from "../../services/authApi";
import { api } from "../../services/api";
import { ENDPOINTS } from "../../services/endpoints";

const INTERESTS = [
  "Frontend Development",
  "Backend Development",
  "Mobile Development",
  "Data Science",
  "UI/UX Design",
  "Cloud/DevOps",
  "Cybersecurity",
  "Project Management",
];

const SKILL_LEVELS = ["Beginner", "Intermediate", "Advanced"];

export default function CandidateSignup() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { login } = useAuth();
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    interests: [] as string[],
    skillLevel: "Intermediate",
    cv: null as File | null,
    skills: "",
    github: "",
    portfolio: "",
  });

  const handleContinueStep1 = () => {
    if (!formData.fullName || !formData.email || !formData.password) {
      showToast("Please fill in all required fields", "error");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      showToast("Passwords do not match", "error");
      return;
    }
    setStep(2);
  };

  const handleContinueStep2 = () => {
    setStep(3);
  };

  const handleFinish = async () => {
    setIsLoading(true);
    try {
      const skillsList = formData.skills
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const response = await authApi.registerCandidate({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        skillLevel: formData.skillLevel,
        skills: skillsList.length > 0 ? skillsList : undefined,
        githubUrl: formData.github || undefined,
        portfolioUrl: formData.portfolio || undefined,
      });
      login(response);

      // Optional: upload CV if provided
      if (formData.cv) {
        try {
          const fd = new FormData();
          fd.append("file", formData.cv);
          await api.upload(ENDPOINTS.CANDIDATE.UPLOAD_CV, fd);
        } catch (cvErr) {
          console.warn("CV upload failed (account still created):", cvErr);
        }
      }

      showToast("Account created successfully!", "success");
      navigate("/candidate", { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Registration failed";
      showToast(msg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = () => {
    handleFinish();
  };

  const toggleInterest = (interest: string) => {
    setFormData({
      ...formData,
      interests: formData.interests.includes(interest)
        ? formData.interests.filter((i) => i !== interest)
        : [...formData.interests, interest],
    });
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-2xl text-zinc-900">Create Candidate Account</h1>
          <p className="text-zinc-600 mt-2">Step {step} of 3</p>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className={`h-2 rounded-full transition-all ${step >= 1 ? "bg-blue-600 w-24" : "bg-zinc-200 w-16"}`} />
          <div className={`h-2 rounded-full transition-all ${step >= 2 ? "bg-blue-600 w-24" : "bg-zinc-200 w-16"}`} />
          <div className={`h-2 rounded-full transition-all ${step >= 3 ? "bg-blue-600 w-24" : "bg-zinc-200 w-16"}`} />
        </div>

        <div className="bg-white rounded-xl border border-zinc-200 p-8">
          {/* Step 1: Account Info */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm text-zinc-700 mb-2">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="John Doe"
                    className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Create password"
                    className="w-full pl-10 pr-12 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder="Confirm password"
                    className="w-full pl-10 pr-12 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                onClick={handleContinueStep1}
                disabled={isLoading}
                className="w-full py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {isLoading ? "Creating..." : "Continue"}
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-zinc-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-zinc-500">Or continue with</span>
                </div>
              </div>

              <button className="w-full flex items-center justify-center gap-3 px-4 py-2.5 border border-zinc-300 rounded-lg hover:bg-zinc-50 transition-colors">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span className="text-sm text-zinc-700">Continue with Google</span>
              </button>

              <div className="pt-4 border-t border-zinc-200 text-center text-sm">
                <span className="text-zinc-600">Already have an account? </span>
                <Link to="/login" className="text-blue-600 hover:text-blue-700">
                  Sign in
                </Link>
              </div>
            </div>
          )}

          {/* Step 2: Interests */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg text-zinc-900 mb-2">Select Your Interests</h2>
                <p className="text-sm text-zinc-600">Choose the areas you're interested in (at least one)</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {INTERESTS.map((interest) => (
                  <button
                    key={interest}
                    onClick={() => toggleInterest(interest)}
                    className={`p-4 border-2 rounded-lg text-left transition-all ${
                      formData.interests.includes(interest)
                        ? "border-blue-500 bg-blue-50"
                        : "border-zinc-200 hover:border-blue-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-zinc-900">{interest}</span>
                      {formData.interests.includes(interest) && (
                        <CheckCircle2 className="w-5 h-5 text-blue-600" />
                      )}
                    </div>
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Skill Level (Optional)</label>
                <div className="grid grid-cols-3 gap-3">
                  {SKILL_LEVELS.map((level) => (
                    <button
                      key={level}
                      onClick={() => setFormData({ ...formData, skillLevel: level })}
                      className={`p-3 border-2 rounded-lg text-sm transition-all ${
                        formData.skillLevel === level
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-zinc-200 text-zinc-700 hover:border-blue-300"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setStep(1)}
                  className="px-6 py-2.5 text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50"
                >
                  <ArrowLeft className="w-4 h-4 inline mr-2" />
                  Back
                </button>
                <button
                  onClick={handleContinueStep2}
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Optional Profile */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg text-zinc-900 mb-2">Complete Your Profile</h2>
                <p className="text-sm text-zinc-600">Add more details to stand out (all optional)</p>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Upload CV</label>
                <div className="border-2 border-dashed border-zinc-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                  <Upload className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
                  <p className="text-sm text-zinc-600 mb-2">Click to upload or drag and drop</p>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setFormData({ ...formData, cv: e.target.files?.[0] || null })}
                    className="text-sm"
                  />
                  {formData.cv && (
                    <p className="text-xs text-green-600 mt-2">{formData.cv.name}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 mb-2">Skills (comma-separated)</label>
                <input
                  type="text"
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  placeholder="React, TypeScript, Node.js"
                  className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-zinc-700 mb-2">GitHub URL</label>
                  <input
                    type="url"
                    value={formData.github}
                    onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                    placeholder="https://github.com/username"
                    className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-zinc-700 mb-2">Portfolio URL</label>
                  <input
                    type="url"
                    value={formData.portfolio}
                    onChange={(e) => setFormData({ ...formData, portfolio: e.target.value })}
                    placeholder="https://yourportfolio.com"
                    className="w-full px-4 py-2.5 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setStep(2)}
                  className="px-6 py-2.5 text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50"
                >
                  <ArrowLeft className="w-4 h-4 inline mr-2" />
                  Back
                </button>
                <button
                  onClick={handleSkip}
                  className="px-6 py-2.5 text-zinc-700 border border-zinc-300 rounded-lg hover:bg-zinc-50"
                >
                  Skip
                </button>
                <button
                  onClick={handleFinish}
                  disabled={isLoading}
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {isLoading ? "Creating Account..." : "Finish"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Eye, EyeOff, Globe } from "lucide-react";
import { registerUser, loginUser, usernameExists } from "@/lib/auth";

export default function SignupPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [, setLocation] = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const invite = params.get("invite");
    if (invite) setInviteCode(invite);
  }, []);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!username.trim()) {
      errs.username = "Username is required";
    } else if (username.trim().length < 6) {
      errs.username = "Username must be at least 6 characters";
    } else if (usernameExists(username.trim())) {
      errs.username = "Username already exists";
    }

    if (!email.trim()) {
      errs.email = "Email is required";
    }

    if (!password) {
      errs.password = "Password is required";
    } else if (password.length < 6) {
      errs.password = "Password must be at least 6 characters";
    }

    if (!confirmPassword) {
      errs.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      errs.confirmPassword = "Passwords do not match";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleRegister = () => {
    if (!validate()) return;

    const result = registerUser(
      username.trim(),
      email.trim(),
      password,
      inviteCode.trim()
    );

    if (!result.success) {
      setErrors({ username: result.error || "Registration failed" });
      return;
    }

    loginUser(username.trim(), password);
    setLocation("/dashboard");
  };

  const inputClass =
    "w-full border-0 border-b border-gray-300 pb-2 text-gray-900 text-base focus:outline-none focus:border-gray-500 bg-transparent placeholder-[#9e9e9e]";

  return (
    <div className="min-h-screen w-full flex flex-col" style={{ backgroundColor: "#ffffff" }}>
      <div
        className="w-full flex flex-col items-start px-6 pt-8 pb-10 relative"
        style={{
          background: "linear-gradient(160deg, #fce8e8 0%, #fddcdc 60%, #f5c4c4 100%)",
          borderBottomLeftRadius: "50% 30%",
          borderBottomRightRadius: "50% 30%",
        }}
      >
        <div className="w-full flex justify-end mb-4">
          <div className="flex items-center gap-1 text-sm">
            <Globe className="w-4 h-4 text-red-600" />
            <span className="text-red-600 font-medium">English</span>
          </div>
        </div>
        <div className="w-full flex items-center justify-between px-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 leading-tight">Hello!</h1>
            <h2 className="text-2xl font-bold text-gray-900 leading-tight">Create an account</h2>
          </div>
          <img src="/logo.png" alt="Red Bull Logo" style={{ width: 120, height: 120, objectFit: "contain" }} />
        </div>
      </div>

      <div className="flex-1 px-6 pt-8">
        {/* Username */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={inputClass}
            placeholder="ENTER USERNAME"
          />
          {errors.username && (
            <p className="text-xs mt-1" style={{ color: "#e60000" }}>{errors.username}</p>
          )}
        </div>

        {/* Email */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="ENTER EMAIL"
          />
          {errors.email && (
            <p className="text-xs mt-1" style={{ color: "#e60000" }}>{errors.email}</p>
          )}
        </div>

        {/* Password */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${inputClass} pr-8`}
              placeholder="ENTER PASSWORD"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-0 bottom-2 text-gray-400"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs mt-1" style={{ color: "#e60000" }}>{errors.password}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`${inputClass} pr-8`}
              placeholder="CONFIRM PASSWORD"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-0 bottom-2 text-gray-400"
            >
              {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-xs mt-1" style={{ color: "#e60000" }}>{errors.confirmPassword}</p>
          )}
        </div>

        {/* Invite Code */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Invite Code <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            className={inputClass}
            placeholder="ENTER INVITE CODE"
          />
        </div>

        <button
          onClick={handleRegister}
          className="w-full py-4 rounded-2xl text-white font-semibold text-lg"
          style={{ backgroundColor: "#cc0000" }}
        >
          Create Account
        </button>

        <div className="mt-3 text-center pb-8">
          <button
            onClick={() => setLocation("/")}
            className="text-sm font-light cursor-pointer"
            style={{ color: "#cc0000" }}
          >
            Already have an account? Login
          </button>
        </div>
      </div>
    </div>
  );
}

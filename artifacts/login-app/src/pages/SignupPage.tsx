import { useState } from "react";
import { useLocation } from "wouter";
import { Eye, EyeOff, Globe } from "lucide-react";

const helperStyle = { color: "#9e9e9e", fontSize: 11, marginTop: 4 };

export default function SignupPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [, setLocation] = useLocation();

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
          <img
            src="/logo.png"
            alt="Red Bull Logo"
            style={{ width: 120, height: 120, objectFit: "contain" }}
          />
        </div>
      </div>

      <div className="flex-1 px-6 pt-8">
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full border-0 border-b border-gray-300 pb-2 text-gray-900 text-base focus:outline-none focus:border-gray-500 bg-transparent"
            placeholder=""
          />
          <p style={helperStyle}>ENTER USERNAME</p>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border-0 border-b border-gray-300 pb-2 text-gray-900 text-base focus:outline-none focus:border-gray-500 bg-transparent"
            placeholder=""
          />
          <p style={helperStyle}>ENTER EMAIL</p>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border-0 border-b border-gray-300 pb-2 text-gray-900 text-base focus:outline-none focus:border-gray-500 bg-transparent pr-8"
              placeholder=""
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-0 bottom-2 text-gray-400"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          <p style={helperStyle}>ENTER PASSWORD</p>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full border-0 border-b border-gray-300 pb-2 text-gray-900 text-base focus:outline-none focus:border-gray-500 bg-transparent pr-8"
              placeholder=""
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-0 bottom-2 text-gray-400"
            >
              {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          <p style={helperStyle}>CONFIRM PASSWORD</p>
        </div>

        <div className="mb-10">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Invite Code <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            className="w-full border-0 border-b border-gray-300 pb-2 text-gray-900 text-base focus:outline-none focus:border-gray-500 bg-transparent"
            placeholder=""
          />
          <p style={helperStyle}>ENTER INVITE CODE</p>
        </div>

        <button
          onClick={() => {
            if (
              username.trim() &&
              email.trim() &&
              password.trim() &&
              confirmPassword.trim() &&
              password === confirmPassword
            ) {
              setLocation("/dashboard");
            }
          }}
          className="w-full py-4 rounded-2xl text-white font-semibold text-lg"
          style={{ backgroundColor: "#cc0000" }}
        >
          Create Account
        </button>

        <div className="mt-3 text-center">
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

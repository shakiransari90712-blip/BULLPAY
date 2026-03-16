import { useState } from "react";
import { useLocation } from "wouter";
import { Eye, EyeOff, Globe } from "lucide-react";
import { loginUser } from "@/lib/auth";
import { adminLogin, ADMIN_USERNAME } from "@/lib/adminAuth";

export default function LoginPage() {
  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [, setLocation] = useLocation();

  const handleLogin = () => {
    if (!account.trim() || !password) {
      setError("Please enter username and password");
      return;
    }

    // Admin credentials check — redirect to admin panel
    if (account.trim() === ADMIN_USERNAME) {
      const ok = adminLogin(account.trim(), password);
      if (ok) {
        setError("");
        setLocation("/admin/dashboard");
      } else {
        setError("Invalid username or password");
      }
      return;
    }

    // Normal user login
    const result = loginUser(account.trim(), password);
    if (!result.success) {
      setError(result.error || "Invalid username or password");
      return;
    }
    setError("");
    setLocation("/dashboard");
  };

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
          <div className="flex items-center gap-1 text-sm text-gray-600">
            <Globe className="w-4 h-4 text-red-600" />
            <span className="text-red-600 font-medium">English</span>
          </div>
        </div>
        <div className="w-full flex items-center justify-between px-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 leading-tight">Hello!</h1>
            <h2 className="text-2xl font-bold text-gray-900 leading-tight">Welcome to login</h2>
          </div>
          <img src="/logo.png" alt="Red Bull Logo" style={{ width: 120, height: 120, objectFit: "contain" }} />
        </div>
      </div>

      <div className="flex-1 px-6 pt-10">
        <div className="mb-8">
          <label className="block text-sm font-medium text-gray-700 mb-1">Account</label>
          <input
            type="text"
            value={account}
            onChange={(e) => { setAccount(e.target.value); setError(""); }}
            className="w-full border-0 border-b border-gray-300 pb-2 text-gray-900 text-base focus:outline-none focus:border-gray-500 bg-transparent placeholder-[#9e9e9e]"
            placeholder="ENTER USERNAME"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
              className="w-full border-0 border-b border-gray-300 pb-2 text-gray-900 text-base focus:outline-none focus:border-gray-500 bg-transparent pr-8 placeholder-[#9e9e9e]"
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
        </div>

        {error && (
          <p className="text-xs mb-4" style={{ color: "#e60000" }}>{error}</p>
        )}

        <div className="mt-6">
          <button
            onClick={handleLogin}
            className="w-full py-4 rounded-2xl text-white font-semibold text-lg"
            style={{ backgroundColor: "#cc0000" }}
          >
            Login
          </button>
        </div>

        <div className="mt-3 text-center">
          <button
            onClick={() => setLocation("/signup")}
            className="text-sm font-light cursor-pointer"
            style={{ color: "#cc0000" }}
          >
            or sign up
          </button>
        </div>
      </div>
    </div>
  );
}

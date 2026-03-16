import { useState } from "react";
import { useLocation } from "wouter";
import { Lock } from "lucide-react";
import { adminLogin } from "@/lib/adminAuth";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [, setLocation] = useLocation();

  const handleLogin = () => {
    if (!username.trim() || !password) {
      setError("Please enter credentials");
      return;
    }
    const ok = adminLogin(username.trim(), password);
    if (ok) {
      setLocation("/admin/dashboard");
    } else {
      setError("Invalid admin credentials");
    }
  };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center"
      style={{ backgroundColor: "#1a1a2e" }}
    >
      <div
        className="w-full max-w-sm mx-4 bg-white rounded-2xl overflow-hidden"
        style={{ boxShadow: "0 8px 40px rgba(0,0,0,0.3)" }}
      >
        <div
          className="flex flex-col items-center py-8 px-6"
          style={{ backgroundColor: "#cc0000" }}
        >
          <div
            className="rounded-full flex items-center justify-center mb-3"
            style={{ width: 60, height: 60, backgroundColor: "rgba(255,255,255,0.2)" }}
          >
            <Lock className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white">Admin Panel</h1>
          <p className="text-xs text-red-200 mt-1">Restricted Access</p>
        </div>

        <div className="px-6 py-8">
          <div className="mb-5">
            <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={e => { setUsername(e.target.value); setError(""); }}
              onKeyDown={e => e.key === "Enter" && handleLogin()}
              className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-800 outline-none focus:border-red-400"
              placeholder="Admin username"
            />
          </div>

          <div className="mb-6">
            <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={e => { setPassword(e.target.value); setError(""); }}
              onKeyDown={e => e.key === "Enter" && handleLogin()}
              className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-800 outline-none focus:border-red-400"
              placeholder="Admin password"
            />
          </div>

          {error && (
            <p className="text-xs text-red-600 mb-4 text-center">{error}</p>
          )}

          <button
            onClick={handleLogin}
            className="w-full py-3 rounded-xl text-white font-semibold text-sm"
            style={{ backgroundColor: "#cc0000" }}
          >
            Login to Admin Panel
          </button>

          <button
            onClick={() => setLocation("/")}
            className="w-full mt-3 py-2 text-xs text-gray-400 text-center"
          >
            ← Back to App
          </button>
        </div>
      </div>
    </div>
  );
}

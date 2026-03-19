import { useState } from "react";
import { useLocation } from "wouter";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";
import { getSession, getUser, updateUser, clearSession } from "@/lib/auth";

export default function ModifyPage() {
  const [, setLocation] = useLocation();
  const [show, setShow] = useState({ old: false, new: false, confirm: false });
  const [vals, setVals] = useState({ old: "", new: "", confirm: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const toggle = (field: "old" | "new" | "confirm") =>
    setShow((s) => ({ ...s, [field]: !s[field] }));

  const handleConfirm = () => {
    setError("");
    const username = getSession();
    if (!username) return;
    const user = getUser(username);
    if (!user) return;

    if (vals.old !== user.password) {
      setError("Incorrect old password");
      return;
    }
    if (vals.new.length < 6) {
      setError("New password must be at least 6 characters");
      return;
    }
    if (vals.new !== vals.confirm) {
      setError("Passwords do not match");
      return;
    }

    updateUser(username, { password: vals.new });
    setSuccess(true);
    setTimeout(() => {
      clearSession();
      setLocation("/");
    }, 1800);
  };

  return (
    <div className="min-h-screen w-full flex flex-col" style={{ backgroundColor: "#f5f5f5" }}>
      <div
        className="w-full flex items-center px-4 pt-12 pb-4 relative"
        style={{ backgroundColor: "#cc0000" }}
      >
        <button onClick={() => setLocation("/mine")} className="absolute left-4 p-1">
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>
        <span className="flex-1 text-center text-white font-semibold text-base">
          Change Password
        </span>
      </div>

      <p className="px-5 py-4 text-sm text-gray-600">
        Contact Administrator if you have any questions
      </p>

      <div className="mx-4 bg-white rounded-xl px-5 pt-2 pb-4" style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
        <div className="py-4" style={{ borderBottom: "1px solid #e5e7eb" }}>
          <p className="text-base font-medium text-gray-900 mb-2">Old password</p>
          <div className="flex items-center">
            <input
              type={show.old ? "text" : "password"}
              value={vals.old}
              onChange={(e) => setVals((v) => ({ ...v, old: e.target.value }))}
              placeholder="Enter Old Password"
              className="flex-1 text-sm text-gray-500 placeholder-gray-400 bg-transparent focus:outline-none"
            />
            <button onClick={() => toggle("old")} className="ml-2 flex-shrink-0">
              {show.old ? (
                <Eye className="w-5 h-5 text-gray-400" />
              ) : (
                <EyeOff className="w-5 h-5 text-gray-400" />
              )}
            </button>
          </div>
        </div>

        <div className="py-4" style={{ borderBottom: "1px solid #e5e7eb" }}>
          <p className="text-base font-medium text-gray-900 mb-2">New password</p>
          <div className="flex items-center">
            <input
              type={show.new ? "text" : "password"}
              value={vals.new}
              onChange={(e) => setVals((v) => ({ ...v, new: e.target.value }))}
              placeholder="Enter New Password"
              className="flex-1 text-sm text-gray-500 placeholder-gray-400 bg-transparent focus:outline-none"
            />
            <button onClick={() => toggle("new")} className="ml-2 flex-shrink-0">
              {show.new ? (
                <Eye className="w-5 h-5 text-gray-400" />
              ) : (
                <EyeOff className="w-5 h-5 text-gray-400" />
              )}
            </button>
          </div>
        </div>

        <div className="py-4">
          <p className="text-base font-medium text-gray-900 mb-2">Confirm new password</p>
          <div className="flex items-center">
            <input
              type={show.confirm ? "text" : "password"}
              value={vals.confirm}
              onChange={(e) => setVals((v) => ({ ...v, confirm: e.target.value }))}
              placeholder="Confirm New Password"
              className="flex-1 text-sm text-gray-500 placeholder-gray-400 bg-transparent focus:outline-none"
            />
            <button onClick={() => toggle("confirm")} className="ml-2 flex-shrink-0">
              {show.confirm ? (
                <Eye className="w-5 h-5 text-gray-400" />
              ) : (
                <EyeOff className="w-5 h-5 text-gray-400" />
              )}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="mx-4 mt-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200">
          <p className="text-sm text-red-600 font-medium">{error}</p>
        </div>
      )}

      {success && (
        <div className="mx-4 mt-4 px-4 py-3 rounded-xl bg-green-50 border border-green-200">
          <p className="text-sm text-green-700 font-semibold">Password updated successfully. Redirecting…</p>
        </div>
      )}

      <div className="px-4 mt-6">
        <button
          onClick={handleConfirm}
          disabled={success}
          className="w-full py-4 rounded-2xl text-white font-semibold text-base"
          style={{ backgroundColor: success ? "#9ca3af" : "#e60000" }}
        >
          Confirm Change
        </button>
      </div>
    </div>
  );
}

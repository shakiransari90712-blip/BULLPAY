import { useState } from "react";
import { useLocation } from "wouter";
import { getSession, clearSession } from "@/lib/auth";
import {
  FileText,
  ArrowLeftRight,
  User,
  ChevronRight,
  Key,
  Info,
  Users,
  TrendingUp,
  Headphones,
  LogOut,
  Coins,
  Gift,
  CreditCard,
  ReceiptText,
} from "lucide-react";

const quickActions = [
  { label: "Recharge", icon: Coins, bg: "#2563eb", path: "/recharge" },
  { label: "Activity", icon: Gift, bg: "#f97316", path: "/activity" },
  { label: "Bank Up", icon: CreditCard, bg: "#16a34a", path: "/bank-up" },
  { label: "Bill", icon: ReceiptText, bg: "#ef4444", path: "/bill" },
];

const menuItems = [
  { label: "Modify", icon: Key, path: "/modify" },
  { label: "user.instructions", icon: Info, path: "/instructions" },
  { label: "Promotion", icon: Users, path: "/promotion" },
  { label: "Historical Statistics", icon: TrendingUp, path: "/historical-statistics" },
  { label: "Customer Service", icon: Headphones, path: null },
  { label: "Exit", icon: LogOut, path: null },
];

export default function MinePage() {
  const [, setLocation] = useLocation();
  const [showExitModal, setShowExitModal] = useState(false);
  const username = getSession() || "Guest";

  const handleExit = () => {
    clearSession();
    setLocation("/");
  };

  return (
    <div className="min-h-screen w-full flex flex-col" style={{ backgroundColor: "#f2f2f2" }}>
      <div
        className="w-full px-5 pt-10 pb-20 relative"
        style={{ backgroundColor: "#cc0000" }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 relative z-10">
            <div
              className="rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center"
              style={{ width: 64, height: 64, backgroundColor: "#bfdbfe", border: "2px solid rgba(255,255,255,0.6)" }}
            >
              <User className="w-10 h-10" style={{ color: "#1d4ed8" }} />
            </div>
            <div>
              <p className="text-white font-bold text-xl leading-tight">{username}</p>
              <p className="text-white text-sm mt-0.5 opacity-90">May you make a lot of money</p>
            </div>
          </div>

          <img
            src="/coinbag_transparent.png"
            alt="Coin Bag"
            style={{ width: 190, height: "auto", marginBottom: -36, marginRight: -10, marginTop: -30, flexShrink: 0 }}
          />
        </div>
      </div>

      <div className="px-4 -mt-8 z-10 relative">
        <div
          className="w-full bg-white rounded-2xl px-4 py-5"
          style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}
        >
          <div className="flex items-center justify-around">
            {quickActions.map(({ label, icon: Icon, bg, path }) => (
              <button
                key={label}
                onClick={() => path && setLocation(path)}
                className="flex flex-col items-center gap-2"
              >
                <div
                  className="rounded-full flex items-center justify-center"
                  style={{ width: 56, height: 56, backgroundColor: bg }}
                >
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <span className="text-xs text-gray-700 font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div
          className="mt-3 w-full bg-white rounded-2xl overflow-hidden"
          style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}
        >
          {menuItems.map(({ label, icon: Icon, path }, index) => (
            <button
              key={label}
              onClick={() => {
                if (label === "Exit") { setShowExitModal(true); return; }
                if (path) setLocation(path);
              }}
              className="w-full flex items-center justify-between px-5 py-4 text-left"
              style={{
                borderBottom: index < menuItems.length - 1 ? "1px solid #f3f4f6" : "none",
              }}
            >
              <div className="flex items-center gap-3">
                <Icon className="w-5 h-5 text-gray-500" />
                <span className="text-sm text-gray-800">{label}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
          ))}
        </div>
      </div>

      {showExitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.35)" }}
        >
          <div className="bg-white rounded-2xl overflow-hidden w-72">
            <div className="px-6 pt-6 pb-4 text-center">
              <p className="text-base font-semibold text-gray-900">Confirm Exit?</p>
              <p className="mt-1 text-xs font-medium" style={{ color: "#e60000" }}>
                You will be logout from account
              </p>
            </div>
            <div className="flex" style={{ borderTop: "1px solid #f3f4f6" }}>
              <button
                className="flex-1 py-4 text-sm font-semibold text-gray-800 text-center"
                style={{ borderRight: "1px solid #f3f4f6" }}
                onClick={() => setShowExitModal(false)}
              >
                Cancel
              </button>
              <button
                className="flex-1 py-4 text-sm font-semibold text-center"
                style={{ color: "#2563eb" }}
                onClick={handleExit}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        className="fixed bottom-0 left-0 right-0 flex items-center justify-around bg-white pt-2 pb-4"
        style={{ borderTop: "1px solid #eeeeee" }}
      >
        <button
          onClick={() => setLocation("/dashboard")}
          className="flex flex-col items-center gap-1"
        >
          <FileText className="w-6 h-6 text-gray-400" />
          <span className="text-xs text-gray-400">order</span>
        </button>

        <button
          onClick={() => setLocation("/transaction")}
          className="flex flex-col items-center gap-1"
        >
          <ArrowLeftRight className="w-6 h-6 text-gray-400" />
          <span className="text-xs text-gray-400">transaction</span>
        </button>

        <button className="flex flex-col items-center gap-1">
          <div
            className="rounded-full flex items-center justify-center"
            style={{ width: 28, height: 28, backgroundColor: "#cc0000" }}
          >
            <User className="w-4 h-4 text-white" />
          </div>
          <span className="text-xs font-medium" style={{ color: "#cc0000" }}>mine</span>
        </button>
      </div>
    </div>
  );
}

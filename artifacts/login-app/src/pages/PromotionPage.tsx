import { useState } from "react";
import { useLocation } from "wouter";
import { ChevronLeft, Copy, Check, Users } from "lucide-react";
import { getSession, getUser } from "@/lib/auth";

export default function PromotionPage() {
  const [, setLocation] = useLocation();
  const [copied, setCopied] = useState(false);

  const username = getSession();
  const user = username ? getUser(username) : null;
  const referralCode = user?.referralCode ?? "------";
  const referrals = user?.referrals ?? [];

  const handleCopy = () => {
    navigator.clipboard.writeText(referralCode).catch(() => {
      const el = document.createElement("textarea");
      el.value = referralCode;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen w-full flex flex-col" style={{ backgroundColor: "#f5f5f5" }}>
      {/* Header */}
      <div
        className="w-full flex items-center px-4 pt-12 pb-4 relative"
        style={{ backgroundColor: "#e60000" }}
      >
        <button onClick={() => setLocation("/mine")} className="absolute left-4 p-1">
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>
        <span className="flex-1 text-center text-white font-semibold text-base">Promotion</span>
      </div>

      {/* Referral code card */}
      <div className="px-4 pt-5">
        <div
          className="bg-white rounded-2xl px-5 py-6 flex flex-col items-center"
          style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}
        >
          <p className="text-xs text-gray-500 mb-3 text-center uppercase tracking-wide">
            Your Referral Code
          </p>

          <div className="flex items-center gap-3 mb-4">
            <span
              className="text-3xl font-bold tracking-widest"
              style={{ color: "#e60000", letterSpacing: "0.18em" }}
            >
              {referralCode}
            </span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
              style={{ backgroundColor: copied ? "#16a34a" : "#e60000" }}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>

          <p
            className="text-xs text-center leading-relaxed"
            style={{ color: "#9e9e9e", maxWidth: 280 }}
          >
            SHARE THIS CODE TO YOUR FRIEND AND GET 0.05% DIRECT COMMISSION OF HIS FIRST 10 DEALS
          </p>
        </div>
      </div>

      {/* Referral count */}
      <div className="px-4 pt-4">
        <div
          className="bg-white rounded-2xl px-5 py-4 flex items-center gap-3"
          style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}
        >
          <div
            className="rounded-full flex items-center justify-center flex-shrink-0"
            style={{ width: 44, height: 44, backgroundColor: "#fef2f2" }}
          >
            <Users className="w-5 h-5" style={{ color: "#e60000" }} />
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Referrals</p>
            <p className="text-lg font-bold text-gray-900">{referrals.length}</p>
          </div>
        </div>
      </div>

      {/* Referred users list */}
      {referrals.length > 0 && (
        <div className="px-4 pt-4">
          <div
            className="bg-white rounded-2xl overflow-hidden"
            style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}
          >
            <p className="px-5 pt-4 pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Referred Users
            </p>
            {referrals.map((name, i) => (
              <div
                key={name}
                className="flex items-center px-5 py-3"
                style={{ borderTop: i > 0 ? "1px solid #f3f4f6" : "none" }}
              >
                <div
                  className="rounded-full flex items-center justify-center mr-3 flex-shrink-0"
                  style={{ width: 32, height: 32, backgroundColor: "#fce8e8" }}
                >
                  <span className="text-sm font-bold" style={{ color: "#e60000" }}>
                    {name[0]?.toUpperCase()}
                  </span>
                </div>
                <span className="text-sm text-gray-800">{name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

import { useState } from "react";
import { useLocation } from "wouter";
import { ChevronLeft, Copy, Check, Users, DollarSign, Info } from "lucide-react";
import { getSession, getUser, ensureReferralCode } from "@/lib/auth";

function fmtEarnings(n: number) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
}

export default function PromotionPage() {
  const [, setLocation] = useLocation();
  const [copied, setCopied] = useState(false);

  const username = getSession() ?? "";
  const referralCode = username ? ensureReferralCode(username) : "------";
  const user = username ? getUser(username) : null;
  const referrals = user?.referrals ?? [];
  const totalEarnings = user?.totalEarnings ?? user?.totalCommission ?? 0;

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

      <div className="px-4 pt-5 flex flex-col gap-4 pb-10">

        {/* ── Referral Code Card ── */}
        <div
          className="rounded-2xl px-6 py-7 flex flex-col items-center"
          style={{
            background: "linear-gradient(135deg, #c00000 0%, #ff3333 60%, #ff6666 100%)",
            boxShadow: "0 8px 24px rgba(200,0,0,0.35)",
            borderRadius: 16,
          }}
        >
          <p
            className="text-xs font-semibold uppercase tracking-widest mb-4"
            style={{ color: "rgba(255,255,255,0.75)" }}
          >
            Your Referral Code
          </p>

          {/* Code box */}
          <div
            className="flex items-center justify-center mb-5 px-6 py-3 rounded-xl"
            style={{ backgroundColor: "rgba(0,0,0,0.18)", minWidth: 200 }}
          >
            <span
              className="font-bold text-white"
              style={{ fontSize: 28, letterSpacing: "0.35em", fontFamily: "monospace" }}
            >
              {referralCode.split("").join(" ")}
            </span>
          </div>

          {/* Copy button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all"
            style={{
              backgroundColor: copied ? "rgba(22,163,74,0.92)" : "rgba(255,255,255,0.22)",
              color: "#fff",
              border: "1.5px solid rgba(255,255,255,0.35)",
            }}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                Copied ✓
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy Code
              </>
            )}
          </button>
        </div>

        {/* ── Stats ── */}
        <div className="flex gap-3">
          {/* Total Referrals */}
          <div
            className="flex-1 flex flex-col items-center py-5 rounded-2xl"
            style={{
              backgroundColor: "#fff",
              boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
              borderRadius: 16,
            }}
          >
            <div
              className="rounded-full flex items-center justify-center mb-3"
              style={{ width: 44, height: 44, backgroundColor: "#fef2f2" }}
            >
              <Users className="w-5 h-5" style={{ color: "#e60000" }} />
            </div>
            <p className="text-2xl font-bold text-gray-900 leading-none">{referrals.length}</p>
            <p className="text-xs text-gray-400 mt-1.5">Total Referrals</p>
          </div>

          {/* Total Earnings */}
          <div
            className="flex-1 flex flex-col items-center py-5 rounded-2xl"
            style={{
              backgroundColor: "#fff",
              boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
              borderRadius: 16,
            }}
          >
            <div
              className="rounded-full flex items-center justify-center mb-3"
              style={{ width: 44, height: 44, backgroundColor: "#f0fdf4" }}
            >
              <DollarSign className="w-5 h-5" style={{ color: "#16a34a" }} />
            </div>
            <p className="text-2xl font-bold text-gray-900 leading-none">
              ${fmtEarnings(totalEarnings)}
            </p>
            <p className="text-xs text-gray-400 mt-1.5">Total Earnings</p>
          </div>
        </div>

        {/* ── Info Box ── */}
        <div
          className="rounded-2xl px-5 py-5"
          style={{
            backgroundColor: "#fff",
            boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
            borderRadius: 16,
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div
              className="rounded-full flex items-center justify-center flex-shrink-0"
              style={{ width: 30, height: 30, backgroundColor: "#fef2f2" }}
            >
              <Info className="w-4 h-4" style={{ color: "#e60000" }} />
            </div>
            <p className="text-sm font-bold text-gray-800">Commission Rules</p>
          </div>
          <div className="flex flex-col gap-3">
            {[
              "GET DIRECT 0.05% COMMISSION OF YOUR SUBCOORDINATE DEALS",
              "ONLY ELIGIBLE FOR FIRST 10 DEALS",
              "GET EASY WITHDRAWAL OF YOUR EARNED COMMISSION",
            ].map((text) => (
              <div key={text} className="flex items-start gap-3">
                <span
                  className="flex-shrink-0 rounded-full mt-0.5"
                  style={{ width: 7, height: 7, backgroundColor: "#e60000", marginTop: 5 }}
                />
                <p className="text-xs text-gray-600 leading-relaxed font-medium">{text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Referred Users List ── */}
        {referrals.length > 0 && (
          <div
            className="rounded-2xl overflow-hidden"
            style={{
              backgroundColor: "#fff",
              boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
              borderRadius: 16,
            }}
          >
            <p className="px-5 pt-4 pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Referred Users ({referrals.length})
            </p>
            {referrals.map((name, i) => (
              <div
                key={name}
                className="flex items-center px-5 py-3"
                style={{ borderTop: i > 0 ? "1px solid #f3f4f6" : "1px solid #f3f4f6" }}
              >
                <div
                  className="rounded-full flex items-center justify-center mr-3 flex-shrink-0"
                  style={{ width: 34, height: 34, backgroundColor: "#fce8e8" }}
                >
                  <span className="text-sm font-bold" style={{ color: "#e60000" }}>
                    {name[0]?.toUpperCase()}
                  </span>
                </div>
                <span className="text-sm text-gray-800">{name}</span>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { FileText, ArrowLeftRight, User } from "lucide-react";
import {
  getSession,
  getUser,
  getBankCard,
  deleteBankCard,
  createOrder,
  type BankCard,
} from "@/lib/auth";

const FUNDING_TYPES = [
  { label: "(105) First Category", rate: 105 },
  { label: "(109) Second Category", rate: 109 },
  { label: "(114) Third Category", rate: 114 },
];

export default function TransactionPage() {
  const [, setLocation] = useLocation();
  const username = getSession() || "Guest";

  const [savedCard, setSavedCard] = useState<BankCard | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [usdAmount, setUsdAmount] = useState("");
  const [selectedFunding, setSelectedFunding] = useState(FUNDING_TYPES[0]);
  const [orderError, setOrderError] = useState("");

  // Load bank card + user stats from database
  const [userData, setUserData] = useState(() => getUser(username));

  useEffect(() => {
    setSavedCard(getBankCard(username));
    setUserData(getUser(username));
  }, [username]);

  const refresh = () => {
    setSavedCard(getBankCard(username));
    setUserData(getUser(username));
  };

  const handleDelete = () => {
    deleteBankCard(username);
    setSavedCard(null);
    setShowDeleteModal(false);
  };

  const handleCreateOrder = () => {
    setOrderError("");
    const usd = parseFloat(usdAmount);
    if (!usd || usd <= 0) { setOrderError("Enter valid amount"); return; }
    const balance = u?.balance ?? 0;
    if (usd > balance) { setOrderError("Insufficient balance"); return; }
    if (usd < 55) return;
    if (!savedCard) return;
    const result = createOrder(username, {
      usdAmount: usd,
      inrAmount: parseFloat((usd * selectedFunding.rate).toFixed(0)),
      fundingType: selectedFunding.label,
      fundingRate: selectedFunding.rate,
      bankCard: savedCard,
    });
    if (!result.success) return;
    refresh();
    setShowOrderModal(false);
    setUsdAmount("");
    setOrderError("");
  };

  const u = userData;
  const stats = [
    { value: `${u?.todayOrders ?? 0}/0`, label: "Today Successful Orders / Today Total Orders" },
    { value: `${u?.totalOrders ?? 0}/0`, label: "Successful Orders / Total Orders" },
    { value: `$${(u?.todayOrderAmount ?? 0).toFixed(2)}`, label: "Today Order Amount" },
    { value: `$${(u?.orderAmount ?? 0).toFixed(2)}`, label: "Order Amount" },
    { value: `$${(u?.todayCommission ?? 0).toFixed(4)}`, label: "Today Commission" },
    { value: `$${(u?.totalCommission ?? 0).toFixed(4)}`, label: "Total Commission" },
  ];

  return (
    <div className="min-h-screen w-full flex flex-col" style={{ backgroundColor: "#f2f2f2" }}>
      <div className="w-full px-5 pt-10 pb-20 relative" style={{ backgroundColor: "#cc0000" }}>
        <div className="flex items-end justify-between">
          <div className="relative z-10 pb-2">
            <h1 className="text-4xl font-bold text-white leading-tight">Hello!</h1>
            <p className="text-white text-lg mt-1 opacity-90">hello,{username}</p>
          </div>
          <img
            src="/coinbag.png"
            alt="Coin Bag"
            style={{ width: 200, height: "auto", marginBottom: -32, marginRight: -10, marginTop: -40 }}
          />
        </div>
      </div>

      <div className="px-4 -mt-8 z-10 relative" style={{ paddingBottom: 80 }}>
        {/* Balance bar */}
        <div
          className="w-full bg-white rounded-2xl flex divide-x divide-gray-200 overflow-hidden"
          style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}
        >
          <div className="flex-1 flex flex-col items-center py-4">
            <span className="text-xl font-semibold text-gray-900">${(u?.balance ?? 0).toFixed(2)}</span>
            <span className="text-xs text-gray-500 mt-1 text-center px-2">Available Balance</span>
          </div>
          <div className="flex-1 flex flex-col items-center py-4">
            <span className="text-xl font-semibold text-gray-900">$0</span>
            <span className="text-xs text-gray-500 mt-1 text-center px-2">Amount in the order</span>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-3 flex flex-col gap-2">
          {stats.map((stat, i) => (
            <div
              key={i}
              className="w-full bg-white rounded-xl flex items-center justify-between px-4 py-3"
              style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
            >
              <span className="text-base font-semibold text-gray-900">{stat.value}</span>
              <span className="text-sm text-gray-500 text-right ml-4">{stat.label}</span>
            </div>
          ))}
        </div>

        {/* Bank card or empty message */}
        {savedCard ? (
          <div className="mt-4">
            <div
              className="bg-white rounded-2xl px-5 py-5"
              style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}
            >
              <div className="flex flex-col gap-3 mb-5">
                {[
                  { label: "Receiver Name", value: savedCard.receiverName },
                  { label: "Receiver Account", value: savedCard.receiverAccount },
                  { label: "IFSC Code", value: savedCard.ifsc },
                  { label: "Receive Type", value: savedCard.receiveType },
                  { label: "Creation Time", value: savedCard.creationTime },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center gap-2">
                    <span className="text-sm text-gray-600 flex-shrink-0">{label}：</span>
                    <span className="text-sm font-semibold text-gray-900">{value}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="px-4 py-2 rounded-lg text-white text-sm font-semibold"
                  style={{ backgroundColor: "#e60000" }}
                >
                  Delete Bank Card
                </button>
                <div className="flex flex-col items-start gap-1">
                  <button
                    onClick={() => {
                      if ((u?.balance ?? 0) <= 0) return;
                      setUsdAmount(""); setSelectedFunding(FUNDING_TYPES[0]); setShowOrderModal(true);
                    }}
                    className="px-4 py-2 rounded-lg text-white text-sm font-semibold"
                    style={{
                      backgroundColor: "#f97316",
                      opacity: (u?.balance ?? 0) <= 0 ? 0.5 : 1,
                      cursor: (u?.balance ?? 0) <= 0 ? "not-allowed" : "pointer",
                    }}
                  >
                    Create Order
                  </button>
                  {(u?.balance ?? 0) <= 0 && (
                    <span className="text-xs" style={{ color: "#e60000" }}>Insufficient balance</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            <div
              className="bg-white rounded-2xl px-5 py-8 flex items-center justify-center"
              style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}
            >
              <p className="text-sm text-gray-400">No bank details added</p>
            </div>
          </div>
        )}

        <p className="mt-3 text-xs mb-6" style={{ color: "#cc0000" }}>
          *When you receive the payment, please confirm the order promptly. Failure to confirm the
          order maliciously will result in penalties.
        </p>
      </div>

      {/* Bottom nav */}
      <div
        className="fixed bottom-0 left-0 right-0 flex items-center justify-around bg-white"
        style={{ height: 70, boxShadow: "0 -2px 8px rgba(0,0,0,0.08)", zIndex: 1000 }}
      >
        <button onClick={() => setLocation("/dashboard")} className="flex flex-col items-center gap-1">
          <FileText className="w-6 h-6 text-gray-400" />
          <span className="text-xs text-gray-400">order</span>
        </button>
        <button className="flex flex-col items-center gap-1">
          <ArrowLeftRight className="w-6 h-6" style={{ color: "#cc0000" }} />
          <span className="text-xs font-medium" style={{ color: "#cc0000" }}>transaction</span>
        </button>
        <button onClick={() => setLocation("/mine")} className="flex flex-col items-center gap-1">
          <User className="w-6 h-6 text-gray-400" />
          <span className="text-xs text-gray-400">mine</span>
        </button>
      </div>

      {/* Create Order modal */}
      {showOrderModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: "rgba(80,0,0,0.45)" }}
        >
          <div className="w-11/12 max-w-sm bg-white rounded-2xl overflow-hidden">
            <div className="px-5 pt-3 pb-2" style={{ borderBottom: "1px solid #f3f4f6" }}>
              <div className="flex items-center">
                <span className="text-sm text-gray-800 w-36 flex-shrink-0">Amount (USD)</span>
                <input
                  type="number"
                  placeholder="Enter Amount"
                  value={usdAmount}
                  onChange={(e) => setUsdAmount(e.target.value)}
                  className="flex-1 text-sm text-gray-700 placeholder-gray-300 outline-none text-right bg-transparent"
                />
              </div>
              {usdAmount !== "" && parseFloat(usdAmount) > 0 && parseFloat(usdAmount) < 55 && !orderError && (
                <p className="text-right text-xs mt-1 pb-1" style={{ color: "#e60000" }}>
                  Minimum order amount is 55 USDT
                </p>
              )}
              {orderError && (
                <p className="text-right text-xs mt-1 pb-1" style={{ color: "#e60000" }}>
                  {orderError}
                </p>
              )}
            </div>
            <div className="flex items-center px-5 py-3" style={{ borderBottom: "1px solid #f3f4f6" }}>
              <span className="text-sm text-gray-800 w-36 flex-shrink-0">Amount (Rupees)</span>
              <span className="flex-1 text-sm text-right" style={{ color: usdAmount ? "#374151" : "#d1d5db" }}>
                {usdAmount && parseFloat(usdAmount) >= 0
                  ? (parseFloat(usdAmount) * selectedFunding.rate).toFixed(0)
                  : "Enter Amount"}
              </span>
            </div>
            <div className="flex items-start px-5 py-3" style={{ borderBottom: "1px solid #f3f4f6" }}>
              <span className="text-sm text-gray-800 w-36 flex-shrink-0 pt-0.5">Types of Funding</span>
              <div className="flex-1 flex flex-col gap-2">
                {FUNDING_TYPES.map((ft) => (
                  <button key={ft.label} onClick={() => setSelectedFunding(ft)} className="flex items-center gap-2">
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{
                        border: selectedFunding.rate === ft.rate ? "none" : "2px solid #d1d5db",
                        backgroundColor: selectedFunding.rate === ft.rate ? "#2563eb" : "transparent",
                      }}
                    >
                      {selectedFunding.rate === ft.rate && (
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12">
                          <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </span>
                    <span className="text-sm text-gray-800">{ft.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3 px-5 py-4">
              <button
                onClick={() => { setShowOrderModal(false); setOrderError(""); setUsdAmount(""); }}
                className="flex-1 py-3 rounded-lg text-white text-sm font-semibold"
                style={{ backgroundColor: "#e60000" }}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateOrder}
                disabled={!usdAmount || parseFloat(usdAmount) < 55 || parseFloat(usdAmount) > (u?.balance ?? 0)}
                className="flex-1 py-3 rounded-lg text-white text-sm font-semibold"
                style={{
                  backgroundColor: "#f4a0a0",
                  opacity: !usdAmount || parseFloat(usdAmount) < 55 || parseFloat(usdAmount) > (u?.balance ?? 0) ? 0.6 : 1,
                  cursor: !usdAmount || parseFloat(usdAmount) < 55 || parseFloat(usdAmount) > (u?.balance ?? 0) ? "not-allowed" : "pointer",
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.35)" }}
        >
          <div className="bg-white rounded-2xl overflow-hidden w-72">
            <div className="px-6 pt-6 pb-4 text-center">
              <p className="text-base font-semibold text-gray-900">Confirm Delete?</p>
              <p className="mt-1 text-xs text-gray-500">Are you sure you want to delete this bank card?</p>
            </div>
            <div className="flex" style={{ borderTop: "1px solid #f3f4f6" }}>
              <button
                className="flex-1 py-4 text-sm font-semibold text-gray-800 text-center"
                style={{ borderRight: "1px solid #f3f4f6" }}
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>
              <button
                className="flex-1 py-4 text-sm font-semibold text-center"
                style={{ color: "#2563eb" }}
                onClick={handleDelete}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

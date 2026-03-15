import { Gift, Home, User } from "lucide-react";

const transactions = [
  { name: "Deposit", time: "12:30 PM", amount: "+50 USDT", color: "#22c55e" },
  { name: "Withdraw", time: "10:15 AM", amount: "-20 USDT", color: "#dc2626" },
  { name: "Transfer", time: "09:45 AM", amount: "-30 USDT", color: "#dc2626" },
];

export default function DashboardPage() {
  return (
    <div className="min-h-screen w-full flex flex-col" style={{ backgroundColor: "#f9f5f5" }}>
      <div
        className="w-full flex flex-col px-6 pt-6 pb-12 relative"
        style={{
          background: "linear-gradient(160deg, #fce8e8 0%, #fddcdc 60%, #f5c4c4 100%)",
          borderBottomLeftRadius: "50% 30%",
          borderBottomRightRadius: "50% 30%",
        }}
      >
        <div className="w-full flex items-center justify-between">
          <div
            className="flex items-center gap-3 px-4 py-3 rounded-2xl"
            style={{ backgroundColor: "rgba(255,255,255,0.85)", boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}
          >
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "#22c55e" }}
            >
              <span className="text-white font-bold text-sm">₮</span>
            </div>
            <span className="text-gray-800 font-medium text-sm">Available Balance</span>
          </div>

          <img
            src="/logo.png"
            alt="Red Bull Logo"
            style={{ width: 120, height: 120, objectFit: "contain" }}
          />
        </div>
      </div>

      <div className="flex-1 px-6 pt-6 pb-32">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Transactions</h2>

        <div className="flex flex-col">
          {transactions.map((tx, i) => (
            <div key={i}>
              <div className="flex items-start justify-between py-4">
                <div>
                  <p className="font-semibold text-gray-900 text-base">{tx.name}</p>
                  <p className="text-gray-400 text-xs mt-1">{tx.time}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-base" style={{ color: tx.color }}>
                    {tx.amount}
                  </p>
                  <p className="text-gray-400 text-xs mt-1">{tx.time}</p>
                </div>
              </div>
              {i < transactions.length - 1 && (
                <div className="border-b border-gray-200" />
              )}
            </div>
          ))}
        </div>
      </div>

      <div
        className="fixed bottom-0 left-0 right-0 flex items-end justify-around px-6 pb-4 pt-3"
        style={{
          background: "linear-gradient(to top, #f0ecec 0%, #f5f2f2 60%, #faf8f8 100%)",
          borderTop: "1px solid #e8e4e4",
        }}
      >
        <div className="flex flex-col items-center gap-1">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center"
            style={{ backgroundColor: "#e8e4e4", boxShadow: "inset 0 1px 3px rgba(0,0,0,0.08)" }}
          >
            <Gift className="w-6 h-6 text-gray-500" />
          </div>
          <span className="text-xs text-gray-500">Reward</span>
        </div>

        <div className="flex flex-col items-center gap-1 -mt-6">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #a3e6a3 0%, #48bb78 50%, #38a169 100%)",
              boxShadow: "0 4px 12px rgba(72,187,120,0.4)",
            }}
          >
            <Home className="w-7 h-7 text-white" />
          </div>
          <span className="text-xs font-medium" style={{ color: "#38a169" }}>Home</span>
        </div>

        <div className="flex flex-col items-center gap-1">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center"
            style={{ backgroundColor: "#e8e4e4", boxShadow: "inset 0 1px 3px rgba(0,0,0,0.08)" }}
          >
            <User className="w-6 h-6 text-gray-500" />
          </div>
          <span className="text-xs text-gray-500">Account</span>
        </div>
      </div>
    </div>
  );
}

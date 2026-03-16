import { useLocation } from "wouter";
import { FileText, ArrowLeftRight, User } from "lucide-react";
import { getSession } from "@/lib/auth";

const stats = [
  { value: "0/0", label: "Today Successful Orders / Today Total Orders" },
  { value: "0/0", label: "Successful Orders / Total Orders" },
  { value: "$0", label: "Today Order Amount" },
  { value: "$0", label: "Order Amount" },
  { value: "$0", label: "Today Commission" },
  { value: "$0", label: "Total Commission" },
];

export default function TransactionPage() {
  const [, setLocation] = useLocation();
  const username = getSession() || "Guest";

  return (
    <div className="min-h-screen w-full flex flex-col" style={{ backgroundColor: "#f2f2f2" }}>
      <div
        className="w-full px-5 pt-10 pb-20 relative"
        style={{ backgroundColor: "#cc0000" }}
      >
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
        <div
          className="w-full bg-white rounded-2xl flex divide-x divide-gray-200 overflow-hidden"
          style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}
        >
          <div className="flex-1 flex flex-col items-center py-4">
            <span className="text-xl font-semibold text-gray-900">$0</span>
            <span className="text-xs text-gray-500 mt-1 text-center px-2">Available Balance</span>
          </div>
          <div className="flex-1 flex flex-col items-center py-4">
            <span className="text-xl font-semibold text-gray-900">$0</span>
            <span className="text-xs text-gray-500 mt-1 text-center px-2">Amount in the order</span>
          </div>
        </div>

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

        <div className="mt-4">
          <button
            className="w-full text-white font-bold text-lg flex items-center justify-center"
            style={{
              backgroundColor: "#e60000",
              borderRadius: 12,
              height: 55,
            }}
          >
            Create Order
          </button>
        </div>

        <p className="mt-3 text-xs mb-6" style={{ color: "#cc0000" }}>
          *When you receive the payment, please confirm the order promptly. Failure to confirm the
          order maliciously will result in penalties.
        </p>
      </div>

      <div
        className="fixed bottom-0 left-0 right-0 flex items-center justify-around bg-white"
        style={{
          height: 70,
          boxShadow: "0 -2px 8px rgba(0,0,0,0.08)",
          zIndex: 1000,
        }}
      >
        <button
          onClick={() => setLocation("/dashboard")}
          className="flex flex-col items-center gap-1"
        >
          <FileText className="w-6 h-6 text-gray-400" />
          <span className="text-xs text-gray-400">order</span>
        </button>

        <button className="flex flex-col items-center gap-1">
          <ArrowLeftRight className="w-6 h-6" style={{ color: "#cc0000" }} />
          <span className="text-xs font-medium" style={{ color: "#cc0000" }}>transaction</span>
        </button>

        <button
          onClick={() => setLocation("/mine")}
          className="flex flex-col items-center gap-1"
        >
          <User className="w-6 h-6 text-gray-400" />
          <span className="text-xs text-gray-400">mine</span>
        </button>
      </div>
    </div>
  );
}

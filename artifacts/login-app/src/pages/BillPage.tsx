import { useState } from "react";
import { useLocation } from "wouter";
import { ChevronLeft, X, Download, Eye, ReceiptText, Gift } from "lucide-react";
import { getSession, getUser } from "@/lib/auth";
import type { SerialBill, RewardBill } from "@/lib/auth";

function fmt(n: number) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
}

function fmtDate(ts: string) {
  const d = new Date(ts);
  return (
    d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) +
    " " +
    d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
  );
}

function shortId(id: string) {
  return id.length > 20 ? id.slice(0, 20) + "…" : id;
}

function downloadBill(bill: SerialBill, username: string) {
  const bd = bill.bankDetails;
  const lines = [
    "============================================",
    "              SERIAL BILL RECEIPT            ",
    "============================================",
    `Bill ID     : ${bill.id}`,
    `Order ID    : ${bill.orderId}`,
    `User        : ${username}`,
    `Date        : ${fmtDate(bill.timestamp)}`,
    `Status      : CONFIRMED`,
    "--------------------------------------------",
    `Amount (USD): $${fmt(bill.amount)}`,
    `Amount (INR): ₹${bill.inrAmount.toFixed(0)}`,
    `Fund Type   : ${bill.fundType}`,
    `Fund Rate   : ${bill.fundRate}%`,
    `Payment Mode: ${bill.paymentMode}`,
    "--------------------------------------------",
    "BANK / PAYMENT DETAILS",
    `Receiver    : ${bd?.receiverName ?? "N/A"}`,
    `Account/UPI : ${bd?.receiverAccount ?? "N/A"}`,
    ...(bd?.ifsc && bd.ifsc !== "N/A" ? [`IFSC        : ${bd.ifsc}`] : []),
    `Type        : ${bd?.receiveType ?? "N/A"}`,
    "============================================",
    "      Thank you for using our service       ",
    "============================================",
  ].join("\n");

  const blob = new Blob([lines], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `bill-${bill.orderId}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

function BankModal({ bill, onClose }: { bill: SerialBill; onClose: () => void }) {
  const bd = bill.bankDetails;
  const rows = [
    { label: "Receiver Name", value: bd?.receiverName ?? "N/A" },
    { label: "Account / UPI", value: bd?.receiverAccount ?? "N/A" },
    ...(bd?.ifsc && bd.ifsc !== "N/A" ? [{ label: "IFSC Code", value: bd.ifsc }] : []),
    { label: "Payment Type", value: bd?.receiveType ?? "N/A" },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-t-2xl p-5 pb-10"
        style={{ backgroundColor: "#fff" }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <p className="text-base font-bold text-gray-800">Bank Details</p>
          <button onClick={onClose}>
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        <p className="text-xs text-gray-400 font-mono mb-4">{bill.orderId}</p>
        <div className="rounded-xl overflow-hidden" style={{ border: "1px solid #e5e7eb" }}>
          {rows.map(({ label, value }, i) => (
            <div
              key={label}
              className="flex items-start justify-between px-4 py-3 gap-3"
              style={{ borderBottom: i < rows.length - 1 ? "1px solid #f3f4f6" : "none" }}
            >
              <span className="text-xs text-gray-500 flex-shrink-0">{label}</span>
              <span className="text-xs font-semibold text-gray-800 text-right break-all">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SerialBillCard({ bill, username }: { bill: SerialBill; username: string }) {
  const [showBank, setShowBank] = useState(false);

  return (
    <>
      <div className="bg-white rounded-xl p-4 mb-3 shadow-sm">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1 min-w-0 pr-2">
            <p className="text-xs text-gray-400 font-mono">{shortId(bill.orderId)}</p>
            <p className="text-xs text-gray-400 mt-0.5">{fmtDate(bill.timestamp)}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-base font-bold" style={{ color: "#e60000" }}>${fmt(bill.amount)}</p>
            <p className="text-xs text-gray-400">₹{bill.inrAmount.toFixed(0)}</p>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap mb-3">
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{ backgroundColor: "#f0fdf4", color: "#16a34a" }}
          >
            {bill.fundType}
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{ backgroundColor: "#eff6ff", color: "#2563eb" }}
          >
            {bill.paymentMode}
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{ backgroundColor: "#f0fdf4", color: "#15803d" }}
          >
            ✓ Confirmed
          </span>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowBank(true)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold"
            style={{ backgroundColor: "#f3f4f6", color: "#374151" }}
          >
            <Eye className="w-3.5 h-3.5" /> View Bank Details
          </button>
          <button
            onClick={() => downloadBill(bill, username)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold text-white"
            style={{ backgroundColor: "#e60000" }}
          >
            <Download className="w-3.5 h-3.5" /> Download Bill
          </button>
        </div>
      </div>

      {showBank && <BankModal bill={bill} onClose={() => setShowBank(false)} />}
    </>
  );
}

function RewardBillCard({ bill }: { bill: RewardBill }) {
  const isCommission = bill.type === "commission";
  return (
    <div className="bg-white rounded-xl p-4 mb-3 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0 pr-2">
          <div className="flex items-center gap-2 mb-1.5">
            <span
              className="text-xs px-2 py-0.5 rounded-full font-semibold"
              style={
                isCommission
                  ? { backgroundColor: "#fff7ed", color: "#ea580c" }
                  : { backgroundColor: "#fdf4ff", color: "#9333ea" }
              }
            >
              {isCommission ? "Commission" : "Bonus"}
            </span>
          </div>
          {isCommission && bill.sourceUser && (
            <p className="text-xs text-gray-500">
              From: <span className="font-semibold text-gray-700">{bill.sourceUser}</span>
            </p>
          )}
          {bill.relatedOrderId && (
            <p className="text-xs text-gray-400 font-mono mt-0.5">{shortId(bill.relatedOrderId)}</p>
          )}
          <p className="text-xs text-gray-400 mt-1">{fmtDate(bill.timestamp)}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-base font-bold" style={{ color: "#16a34a" }}>+${fmt(bill.amount)}</p>
        </div>
      </div>
    </div>
  );
}

const TABS = ["Serial Bill", "Reward Record"] as const;

export default function BillPage() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<"Serial Bill" | "Reward Record">("Serial Bill");

  const username = getSession() || "";
  const user = getUser(username);
  const serialBills: SerialBill[] = [...(user?.serialBills || [])].reverse();
  const rewardBills: RewardBill[] = [...(user?.rewardBills || [])].reverse();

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
        <span className="flex-1 text-center text-white font-semibold text-base">My Bill</span>
      </div>

      {/* Tabs */}
      <div className="w-full bg-white flex" style={{ borderBottom: "1px solid #f3f4f6" }}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="flex-1 py-4 text-sm font-semibold relative"
              style={{ color: isActive ? "#e60000" : "#9ca3af" }}
            >
              {tab}
              {isActive && (
                <span
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full"
                  style={{ width: 32, height: 3, backgroundColor: "#e60000" }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 px-4 pt-4 pb-10 overflow-y-auto">
        {activeTab === "Serial Bill" && (
          <>
            {serialBills.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <ReceiptText className="w-12 h-12 text-gray-300" />
                <p className="text-sm text-gray-400">No serial bills yet</p>
                <p className="text-xs text-gray-300 text-center px-8">
                  Bills appear here after your orders are confirmed
                </p>
              </div>
            ) : (
              serialBills.map(b => (
                <SerialBillCard key={b.id} bill={b} username={username} />
              ))
            )}
          </>
        )}

        {activeTab === "Reward Record" && (
          <>
            {rewardBills.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <Gift className="w-12 h-12 text-gray-300" />
                <p className="text-sm text-gray-400">No reward bills yet</p>
                <p className="text-xs text-gray-300 text-center px-8">
                  Referral commissions and bonuses appear here
                </p>
              </div>
            ) : (
              rewardBills.map(b => (
                <RewardBillCard key={b.id} bill={b} />
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
}

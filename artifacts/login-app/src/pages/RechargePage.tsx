import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ChevronLeft, Copy, Check } from "lucide-react";
import { getSession } from "@/lib/auth";
import {
  submitRechargeRequest,
  getRechargeRequests,
  confirmRechargePayment,
  quitRecharge,
  type RechargeRequest,
} from "@/lib/adminAuth";

const TABS = ["waiting", "success", "failure", "Recharge successful", "Order closed"] as const;
type TabKey = typeof TABS[number];

const STATUS_TAB_MAP: Record<string, TabKey> = {
  waiting: "waiting",
  success: "success",
  failure: "failure",
  "recharge successful": "Recharge successful",
  closed: "Order closed",
};

const PAYMENT_ADDRESS = "TUUNkyUG8rwwMrBrcvwPNcXRCMCtgex7St";

function fmtDate(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

const STATUS_COLOR: Record<string, string> = {
  waiting: "#f97316",
  success: "#2563eb",
  failure: "#e60000",
  "recharge successful": "#16a34a",
  closed: "#9ca3af",
};

export default function RechargePage() {
  const [, setLocation] = useLocation();
  const username = getSession() || "";

  const [activeTab, setActiveTab] = useState<TabKey>("waiting");
  const [amount, setAmount] = useState("");
  const [copied, setCopied] = useState(false);
  const [orders, setOrders] = useState<RechargeRequest[]>([]);

  // Per-order TRX ID inputs and errors
  const [trxInputs, setTrxInputs] = useState<Record<string, string>>({});
  const [trxErrors, setTrxErrors] = useState<Record<string, string>>({});

  const reload = () => {
    if (!username) return;
    setOrders(
      getRechargeRequests().filter(r => r.username === username)
    );
  };

  useEffect(() => { reload(); }, [username]);

  const handleCopy = () => {
    navigator.clipboard.writeText(PAYMENT_ADDRESS).catch(() => {
      const el = document.createElement("textarea");
      el.value = PAYMENT_ADDRESS;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = () => {
    const n = parseFloat(amount);
    if (!n || n < 55) return;
    if (!username) return;
    submitRechargeRequest(username, n);
    setAmount("");
    reload();
    setActiveTab("waiting");
  };

  const handleConfirmPayment = (id: string) => {
    const trxId = (trxInputs[id] || "").trim();
    if (!trxId) {
      setTrxErrors(prev => ({ ...prev, [id]: "Please enter TRX ID" }));
      return;
    }
    confirmRechargePayment(id, trxId);
    reload();
  };

  const handleQuit = (id: string) => {
    quitRecharge(id);
    reload();
  };

  const tabOrders = orders.filter(
    o => STATUS_TAB_MAP[o.status] === activeTab
  );

  return (
    <div className="min-h-screen w-full flex flex-col" style={{ backgroundColor: "#f2f2f2" }}>
      {/* Header */}
      <div
        className="w-full flex items-center px-4 pt-12 pb-4 relative"
        style={{ backgroundColor: "#cc0000" }}
      >
        <button onClick={() => setLocation("/mine")} className="absolute left-4 p-1">
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>
        <span className="flex-1 text-center text-white font-semibold text-base">Recharge</span>
      </div>

      <div className="px-4 pt-4 pb-4">
        {/* Main form card */}
        <div
          className="w-full bg-white rounded-2xl px-5 py-4"
          style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}
        >
          {/* Amount */}
          <div className="flex items-center justify-between py-3" style={{ borderBottom: "1px solid #f3f4f6" }}>
            <span className="text-sm font-medium text-gray-900 whitespace-nowrap">Recharge Amount</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Minimum input is 55 USDT"
              className="text-right text-sm text-gray-400 placeholder-gray-400 bg-transparent focus:outline-none min-w-0 ml-3"
              style={{ width: "170px" }}
            />
          </div>

          {/* Payment address */}
          <div className="py-4" style={{ borderBottom: "1px solid #f3f4f6" }}>
            <span className="text-sm font-medium text-gray-900 block mb-2">Payment Address</span>
            <div
              className="flex items-center gap-2 rounded-xl px-3 py-2.5"
              style={{ backgroundColor: "#f7f7f7", border: "1px solid #eeeeee" }}
            >
              <span
                className="flex-1 text-xs break-all leading-relaxed"
                style={{ color: "#444444", fontFamily: "monospace" }}
              >
                {PAYMENT_ADDRESS}
              </span>
              <button
                onClick={handleCopy}
                className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white"
                style={{ backgroundColor: copied ? "#16a34a" : "#cc0000" }}
              >
                {copied
                  ? <><Check className="w-3.5 h-3.5" /> Copied</>
                  : <><Copy className="w-3.5 h-3.5" /> Copy</>}
              </button>
            </div>
          </div>

          <p className="text-sm text-gray-700 py-3" style={{ borderBottom: "1px solid #f3f4f6" }}>
            *Current Recharge Rate:&nbsp; 1
          </p>

          {/* Validate amount before submitting */}
          {amount !== "" && parseFloat(amount) < 55 && (
            <p className="text-xs mt-2" style={{ color: "#e60000" }}>Minimum recharge is 55 USDT</p>
          )}

          <button
            onClick={handleSubmit}
            disabled={!amount || parseFloat(amount) < 55}
            className="w-full mt-4 mb-3 py-4 rounded-2xl text-white font-semibold text-base"
            style={{
              backgroundColor: "#cc0000",
              opacity: !amount || parseFloat(amount) < 55 ? 0.6 : 1,
              cursor: !amount || parseFloat(amount) < 55 ? "not-allowed" : "pointer",
            }}
          >
            Submit Recharge
          </button>

          <div className="flex flex-col gap-2 pb-1">
            <p className="text-sm leading-snug" style={{ color: "#cc0000" }}>
              1. Repeated submission of recharge orders or empty orders will result in penalties such as account suspension.
            </p>
            <p className="text-sm leading-snug" style={{ color: "#cc0000" }}>
              2. After generating the order, please complete the transfer within 5 minutes, otherwise it will not be credited.
            </p>
            <p className="text-sm leading-snug" style={{ color: "#cc0000" }}>
              3. If the payment is not made according to the order amount, it will not be credited automatically. Please contact online customer service for assistance.
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div
          className="mt-3 w-full bg-white rounded-2xl overflow-hidden"
          style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}
        >
          <div className="flex overflow-x-auto" style={{ scrollbarWidth: "none" }}>
            {TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className="flex-shrink-0 px-4 py-3 text-sm relative whitespace-nowrap"
                  style={{ color: isActive ? "#cc0000" : "#666666", fontWeight: isActive ? 600 : 400 }}
                >
                  {tab}
                  {isActive && (
                    <span
                      className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full"
                      style={{ backgroundColor: "#cc0000" }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Orders in selected tab */}
          {tabOrders.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No records</p>
          ) : (
            tabOrders.map((order) => (
              <div
                key={order.id}
                className="px-5 py-4"
                style={{ borderTop: "1px solid #f3f4f6" }}
              >
                {/* Order details */}
                <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-gray-500">Order status</span>
                  <span className="text-sm font-semibold" style={{ color: STATUS_COLOR[order.status] || "#374151" }}>
                    {order.status}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-gray-500">Time of payment</span>
                  <span className="text-sm text-gray-800">{fmtDate(order.createdTime)}</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-gray-500">USDT Amount</span>
                  <span className="text-sm font-bold" style={{ color: "#16a34a" }}>{order.amount} USDT</span>
                </div>
                {order.trxId && (
                  <div className="flex items-center justify-between py-1">
                    <span className="text-sm text-gray-500">TRX ID</span>
                    <span className="text-xs font-mono text-gray-700 break-all text-right ml-4">{order.trxId}</span>
                  </div>
                )}
                {order.processedTime && (
                  <div className="flex items-center justify-between py-1">
                    <span className="text-sm text-gray-500">Processed</span>
                    <span className="text-sm text-gray-600">{fmtDate(order.processedTime)}</span>
                  </div>
                )}

                {/* Waiting actions: TRX ID + Quit + Confirm */}
                {order.status === "waiting" && (
                  <div className="mt-3">
                    {/* TRX ID input */}
                    <div
                      className="flex items-center rounded-xl px-3 py-2.5 mb-1"
                      style={{ backgroundColor: "#f7f7f7", border: "1px solid #eeeeee" }}
                    >
                      <span className="text-sm text-gray-700 flex-shrink-0 mr-2">TRX ID</span>
                      <input
                        type="text"
                        placeholder="Enter transaction ID"
                        value={trxInputs[order.id] || ""}
                        onChange={(e) => {
                          setTrxInputs(prev => ({ ...prev, [order.id]: e.target.value }));
                          setTrxErrors(prev => ({ ...prev, [order.id]: "" }));
                        }}
                        className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 outline-none"
                      />
                    </div>
                    {trxErrors[order.id] && (
                      <p className="text-xs mb-2" style={{ color: "#e60000" }}>{trxErrors[order.id]}</p>
                    )}
                    {/* Quit / Confirm buttons */}
                    <div className="flex gap-3 mt-3">
                      <button
                        onClick={() => handleQuit(order.id)}
                        className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-gray-700 bg-white"
                        style={{ border: "1.5px solid #e5e7eb" }}
                      >
                        Quit
                      </button>
                      <button
                        onClick={() => handleConfirmPayment(order.id)}
                        className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white"
                        style={{ backgroundColor: "#e60000", border: "1.5px solid #e60000" }}
                      >
                        Confirm payment
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

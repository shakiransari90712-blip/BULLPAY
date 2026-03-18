import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { Search, Calendar, FileText, ArrowLeftRight, User } from "lucide-react";
import { getSession, getUser, cancelOrder, confirmOrder, type OrderRecord, type OrderStatus } from "@/lib/auth";

const TABS = [
  "All Orders",
  "Waiting for Payment",
  "Paid",
  "Confirmed",
  "Cancelled",
  "Rejected",
];

const TAB_STATUS_MAP: Record<string, OrderStatus | null> = {
  "All Orders": null,
  "Waiting for Payment": "waiting",
  "Paid": "paid",
  "Confirmed": "confirmed",
  "Cancelled": "cancelled",
  "Rejected": "rejected",
};

const STATUS_COLORS: Record<OrderStatus, { text: string; bg: string }> = {
  waiting: { text: "#f97316", bg: "#fff7ed" },
  paid: { text: "#2563eb", bg: "#eff6ff" },
  confirmed: { text: "#16a34a", bg: "#dcfce7" },
  cancelled: { text: "#6b7280", bg: "#f3f4f6" },
  rejected: { text: "#e60000", bg: "#fee2e2" },
};

function fmtDate(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("All Orders");
  const [searchValue, setSearchValue] = useState("");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [, setLocation] = useLocation();

  const username = getSession() || "";

  const reload = useCallback(() => {
    if (!username) return;
    const user = getUser(username);
    const allOrders = ([...(user?.orders || [])] as OrderRecord[])
      .sort((a, b) => new Date(b.createdTime).getTime() - new Date(a.createdTime).getTime());
    setOrders(allOrders);
  }, [username]);

  useEffect(() => { reload(); }, [reload]);

  const handleCancel = (orderId: string) => {
    cancelOrder(username, orderId);
    reload();
  };

  const handleConfirm = (orderId: string) => {
    confirmOrder(username, orderId);
    reload();
  };

  const filterStatus = TAB_STATUS_MAP[activeTab];
  const filtered = orders.filter(o => {
    const statusMatch = filterStatus === null || o.status === filterStatus;
    const searchMatch = !searchValue || o.id.toLowerCase().includes(searchValue.toLowerCase());
    return statusMatch && searchMatch;
  });

  return (
    <div className="min-h-screen w-full flex flex-col" style={{ backgroundColor: "#f2f2f2" }}>
      <div className="w-full bg-white px-4 pt-4 pb-0 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <div
            className="flex-1 flex items-center gap-2 px-3 py-2 rounded-full"
            style={{ border: "1.5px solid #cc0000" }}
          >
            <Search className="w-4 h-4 flex-shrink-0" style={{ color: "#cc0000" }} />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search Order Number/Receipt"
              className="flex-1 text-sm bg-transparent focus:outline-none text-gray-700 placeholder-gray-400 min-w-0"
            />
            <div className="w-px h-4 bg-gray-300 flex-shrink-0" />
            <Calendar className="w-4 h-4 flex-shrink-0" style={{ color: "#cc0000" }} />
          </div>
          <button
            className="text-sm font-medium flex-shrink-0 px-1"
            style={{ color: "#cc0000" }}
          >
            search
          </button>
        </div>

        <div
          className="flex overflow-x-auto gap-0"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="flex-shrink-0 px-3 py-3 text-sm font-medium relative whitespace-nowrap"
                style={{ color: isActive ? "#cc0000" : "#666666" }}
              >
                {tab}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full"
                    style={{ backgroundColor: "#cc0000" }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders list */}
      <div className="flex-1 px-4 pt-3 pb-24">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl flex items-center justify-center py-12 mt-2" style={{ boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
            <p className="text-sm text-gray-400">No orders found</p>
          </div>
        ) : (
          filtered.map(order => {
            const sc = STATUS_COLORS[order.status] ?? { text: "#374151", bg: "#f3f4f6" };
            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl mb-3 overflow-hidden"
                style={{ boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}
              >
                <div className="px-4 pt-4 pb-3">
                  {/* Order ID + status */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-400 font-mono">{order.id}</span>
                    <span
                      className="text-xs font-semibold px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: sc.bg, color: sc.text }}
                    >
                      {order.status === "waiting" ? "Waiting for Payment" : order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </div>

                  {/* Amount */}
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-500">USD Amount</span>
                    <span className="text-sm font-bold" style={{ color: "#16a34a" }}>${(order.usdAmount ?? 0).toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-500">INR Amount</span>
                    <span className="text-sm text-gray-700">₹{(order.inrAmount ?? 0).toFixed(0)}</span>
                  </div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-500">Type</span>
                    <span className="text-sm text-gray-700">{order.fundingType}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Time</span>
                    <span className="text-xs text-gray-500">{fmtDate(order.createdTime)}</span>
                  </div>
                  {order.confirmedTime && (
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm text-gray-500">Confirmed</span>
                      <span className="text-xs text-gray-500">{fmtDate(order.confirmedTime)}</span>
                    </div>
                  )}
                </div>

                {/* Action buttons */}
                {order.status === "waiting" && (
                  <div className="px-4 pb-4">
                    <button
                      onClick={() => handleCancel(order.id)}
                      className="w-full py-2.5 rounded-xl text-sm font-semibold"
                      style={{ border: "1.5px solid #e60000", color: "#e60000", backgroundColor: "white" }}
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {order.status === "paid" && (
                  <div className="px-4 pb-4">
                    <button
                      onClick={() => handleConfirm(order.id)}
                      className="w-full py-2.5 rounded-xl text-sm font-semibold text-white"
                      style={{ backgroundColor: "#cc0000" }}
                    >
                      Confirm
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Bottom nav */}
      <div
        className="fixed bottom-0 left-0 right-0 flex items-center justify-around bg-white pt-2 pb-4"
        style={{ borderTop: "1px solid #eeeeee" }}
      >
        <button className="flex flex-col items-center gap-1">
          <div className="relative">
            <FileText className="w-6 h-6" style={{ color: "#cc0000" }} />
            <Search
              className="w-3 h-3 absolute -bottom-0.5 -right-0.5"
              style={{ color: "#cc0000" }}
            />
          </div>
          <span className="text-xs font-medium" style={{ color: "#cc0000" }}>order</span>
        </button>

        <button
          onClick={() => setLocation("/transaction")}
          className="flex flex-col items-center gap-1"
        >
          <ArrowLeftRight className="w-6 h-6 text-gray-400" />
          <span className="text-xs text-gray-400">transaction</span>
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

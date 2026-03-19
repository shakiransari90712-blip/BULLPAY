import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import {
  LayoutDashboard, Users, Wallet, RefreshCw, ShoppingBag,
  BadgeDollarSign, Share2, LogOut, Search, Check, X, Trash2,
  ChevronDown, ChevronUp, ScrollText,
} from "lucide-react";
import {
  isAdminLoggedIn, adminLogout, getAllUsers, getDashboardStats,
  addBalance, deductBalance, deleteUserAccount,
  getRechargeRequests, approveRecharge, rejectRecharge,
  getAllOrders, markOrderPaid, updateOrderStatus, deleteOrder,
  getAdminLogs, setUserCommission, setActivityProgress,
  type RechargeRequest, type OrderRecord,
} from "@/lib/adminAuth";
import type { UserAccount, UserActivity } from "@/lib/auth";

type Tab = "dashboard" | "users" | "balance" | "recharge" | "orders" | "commission" | "referrals" | "activity" | "logs";

const TABS: { id: Tab; label: string; Icon: React.FC<React.SVGProps<SVGSVGElement>> }[] = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "users", label: "Users", Icon: Users },
  { id: "balance", label: "Balance", Icon: Wallet },
  { id: "recharge", label: "Recharge", Icon: RefreshCw },
  { id: "orders", label: "Orders", Icon: ShoppingBag },
  { id: "commission", label: "Commission", Icon: BadgeDollarSign },
  { id: "referrals", label: "Referrals", Icon: Share2 },
  { id: "activity", label: "Activity", Icon: BadgeDollarSign },
  { id: "logs", label: "Logs", Icon: ScrollText },
];

function fmt(n: number) { return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function fmtDate(iso: string) { return new Date(iso).toLocaleString(); }

// ─── Dashboard ───────────────────────────────────────────────
function DashboardSection() {
  const s = getDashboardStats();
  const cards = [
    { label: "Total Users", value: s.totalUsers, color: "#3b82f6" },
    { label: "Total Orders", value: s.totalOrders, color: "#8b5cf6" },
    { label: "Today's Orders", value: s.todayOrders, color: "#f97316" },
    { label: "Total Revenue ($)", value: `$${fmt(s.totalRevenue)}`, color: "#10b981" },
    { label: "Total Commission ($)", value: `$${fmt(s.totalCommission)}`, color: "#e60000" },
  ];
  return (
    <div>
      <h2 className="text-base font-bold text-gray-800 mb-4">Overview</h2>
      <div className="grid grid-cols-2 gap-3">
        {cards.map(c => (
          <div key={c.label} className="bg-white rounded-xl p-4 shadow-sm">
            <p className="text-xs text-gray-500 mb-1">{c.label}</p>
            <p className="text-xl font-bold" style={{ color: c.color }}>{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Users ───────────────────────────────────────────────────
function UsersSection() {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => { setUsers(getAllUsers()); }, []);

  const filtered = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (username: string) => {
    if (!confirm(`Delete user "${username}"? This cannot be undone.`)) return;
    deleteUserAccount(username);
    setUsers(getAllUsers());
  };

  return (
    <div>
      <h2 className="text-base font-bold text-gray-800 mb-3">User Management</h2>
      <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 shadow-sm mb-3">
        <Search className="w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search username..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 text-sm outline-none bg-transparent text-gray-700"
        />
      </div>
      {filtered.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8">No users found</p>
      )}
      {filtered.map(u => (
        <div key={u.username} className="bg-white rounded-xl shadow-sm mb-2 overflow-hidden">
          <button
            className="w-full flex items-center justify-between px-4 py-3"
            onClick={() => setExpanded(expanded === u.username ? null : u.username)}
          >
            <div className="text-left">
              <p className="text-sm font-semibold text-gray-800">{u.username}</p>
              <p className="text-xs text-gray-400">${fmt(u.balance || 0)} balance</p>
            </div>
            <div className="flex items-center gap-2">
              {expanded === u.username
                ? <ChevronUp className="w-4 h-4 text-gray-400" />
                : <ChevronDown className="w-4 h-4 text-gray-400" />}
            </div>
          </button>
          {expanded === u.username && (
            <div className="px-4 pb-4 border-t border-gray-50">
              <div className="grid grid-cols-2 gap-2 mt-3 mb-3">
                {[
                  ["Email", u.email],
                  ["Balance", `$${fmt(u.balance || 0)}`],
                  ["Total Orders", u.totalOrders || 0],
                  ["Total Commission", `$${fmt(u.totalCommission || 0)}`],
                  ["Referrals", (u.referrals || []).length],
                  ["Referral Code", u.referralCode || "—"],
                  ["Joined", u.createdTime ? fmtDate(u.createdTime) : "—"],
                ].map(([k, v]) => (
                  <div key={String(k)} className="bg-gray-50 rounded-lg p-2">
                    <p className="text-xs text-gray-400">{k}</p>
                    <p className="text-xs font-semibold text-gray-700 break-all">{String(v)}</p>
                  </div>
                ))}
              </div>
              <button
                onClick={() => handleDelete(u.username)}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-white"
                style={{ backgroundColor: "#e60000" }}
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Account
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Balance ─────────────────────────────────────────────────
function BalanceSection() {
  const [search, setSearch] = useState("");
  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState<"add" | "deduct">("add");
  const [msg, setMsg] = useState("");
  const users = getAllUsers();
  const found = users.find(u => u.username.toLowerCase() === search.toLowerCase());

  const handle = () => {
    if (!found) return setMsg("User not found");
    const n = parseFloat(amount);
    if (!n || n <= 0) return setMsg("Enter a valid amount");
    if (mode === "add") addBalance(found.username, n);
    else deductBalance(found.username, n);
    setMsg(`${mode === "add" ? "Added" : "Deducted"} $${n} ${mode === "add" ? "to" : "from"} ${found.username}`);
    setAmount("");
  };

  return (
    <div>
      <h2 className="text-base font-bold text-gray-800 mb-4">Balance Control</h2>
      <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
        <label className="text-xs font-semibold text-gray-500 uppercase mb-2 block">Username</label>
        <input
          type="text"
          placeholder="Enter exact username"
          value={search}
          onChange={e => { setSearch(e.target.value); setMsg(""); }}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-red-300 mb-3"
        />
        {found && (
          <div className="flex gap-2 mb-3 text-xs bg-green-50 text-green-700 rounded-lg px-3 py-2">
            <Check className="w-3.5 h-3.5 mt-0.5" />
            <span>Found: <strong>{found.username}</strong> — Current: <strong>${fmt(found.balance || 0)}</strong></span>
          </div>
        )}
        <div className="flex gap-2 mb-3">
          {(["add", "deduct"] as const).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className="flex-1 py-2 rounded-lg text-xs font-semibold"
              style={{
                backgroundColor: mode === m ? (m === "add" ? "#16a34a" : "#e60000") : "#f3f4f6",
                color: mode === m ? "white" : "#374151",
              }}
            >
              {m === "add" ? "+ Add Balance" : "− Deduct Balance"}
            </button>
          ))}
        </div>
        <input
          type="number"
          placeholder="Amount ($)"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-red-300 mb-3"
        />
        <button
          onClick={handle}
          className="w-full py-3 rounded-xl text-white text-sm font-semibold"
          style={{ backgroundColor: mode === "add" ? "#16a34a" : "#e60000" }}
        >
          Confirm {mode === "add" ? "Add" : "Deduct"}
        </button>
        {msg && <p className="text-xs text-center mt-2 text-gray-600">{msg}</p>}
      </div>

      {/* Transaction history for found user */}
      {found && (found.transactions || []).length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Transaction History</p>
          {[...(found.transactions || [])].reverse().slice(0, 20).map((t, i) => (
            <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
              <div>
                <p className="text-xs text-gray-700">{t.description}</p>
                <p className="text-xs text-gray-400">{fmtDate(t.time)}</p>
              </div>
              <span className={`text-xs font-semibold ${t.amount >= 0 ? "text-green-600" : "text-red-600"}`}>
                {t.amount >= 0 ? "+" : ""}${fmt(t.amount)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Recharge ─────────────────────────────────────────────────
function RechargeSection() {
  const [requests, setRequests] = useState<RechargeRequest[]>([]);
  useEffect(() => { setRequests(getRechargeRequests()); }, []);

  const handleApprove = (id: string) => {
    approveRecharge(id);
    setRequests(getRechargeRequests());
  };
  const handleReject = (id: string) => {
    rejectRecharge(id);
    setRequests(getRechargeRequests());
  };

  // "success" = user confirmed payment, awaiting admin review
  const pending = requests.filter(r => r.status === "success");
  const processed = requests.filter(r => r.status !== "success" && r.status !== "waiting");
  const waiting = requests.filter(r => r.status === "waiting");

  const statusColors: Record<string, { bg: string; text: string }> = {
    "recharge successful": { bg: "#dcfce7", text: "#16a34a" },
    failure: { bg: "#fee2e2", text: "#e60000" },
    closed: { bg: "#f3f4f6", text: "#6b7280" },
    waiting: { bg: "#fff7ed", text: "#f97316" },
    success: { bg: "#eff6ff", text: "#2563eb" },
  };

  return (
    <div>
      <h2 className="text-base font-bold text-gray-800 mb-4">Recharge Requests</h2>

      {/* Awaiting admin review */}
      <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
        Awaiting Approval ({pending.length})
      </p>
      {pending.length === 0 && (
        <p className="text-sm text-gray-400 mb-4 text-center py-4 bg-white rounded-xl">No pending approvals</p>
      )}
      {pending.map(r => (
        <div key={r.id} className="bg-white rounded-xl shadow-sm p-4 mb-2">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-sm font-semibold text-gray-800">{r.username}</p>
              <p className="text-xs text-gray-400">{r.id}</p>
              <p className="text-xs text-gray-400">{fmtDate(r.createdTime)}</p>
            </div>
            <span className="text-lg font-bold text-green-600">${fmt(r.amount)}</span>
          </div>
          {r.trxId && (
            <div className="mb-3 bg-gray-50 rounded-lg px-3 py-2">
              <p className="text-xs text-gray-500 mb-0.5">TRX ID</p>
              <p className="text-xs font-mono text-gray-800 break-all">{r.trxId}</p>
            </div>
          )}
          <div className="flex gap-2">
            <button
              onClick={() => handleApprove(r.id)}
              className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-semibold text-white"
              style={{ backgroundColor: "#16a34a" }}
            >
              <Check className="w-3.5 h-3.5" /> Approve
            </button>
            <button
              onClick={() => handleReject(r.id)}
              className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-semibold text-white"
              style={{ backgroundColor: "#e60000" }}
            >
              <X className="w-3.5 h-3.5" /> Reject
            </button>
          </div>
        </div>
      ))}

      {/* Waiting (user not yet confirmed payment) */}
      {waiting.length > 0 && (
        <>
          <p className="text-xs font-semibold text-gray-500 uppercase mb-2 mt-4">
            Waiting for User ({waiting.length})
          </p>
          {waiting.map(r => (
            <div key={r.id} className="bg-white rounded-xl shadow-sm p-4 mb-2 flex justify-between items-center">
              <div>
                <p className="text-sm font-semibold text-gray-700">{r.username}</p>
                <p className="text-xs text-gray-400">${fmt(r.amount)} · {fmtDate(r.createdTime)}</p>
              </div>
              <span className="text-xs font-semibold px-2 py-1 rounded-full" style={{ backgroundColor: "#fff7ed", color: "#f97316" }}>
                waiting
              </span>
            </div>
          ))}
        </>
      )}

      {/* Processed */}
      {processed.length > 0 && (
        <>
          <p className="text-xs font-semibold text-gray-500 uppercase mb-2 mt-4">
            Processed ({processed.length})
          </p>
          {processed.map(r => (
            <div key={r.id} className="bg-white rounded-xl shadow-sm p-4 mb-2">
              <div className="flex justify-between items-center mb-1">
                <div>
                  <p className="text-sm font-semibold text-gray-700">{r.username}</p>
                  <p className="text-xs text-gray-400">${fmt(r.amount)} · {fmtDate(r.createdTime)}</p>
                  {r.trxId && <p className="text-xs font-mono text-gray-500 mt-0.5">TRX: {r.trxId}</p>}
                </div>
                <span
                  className="text-xs font-semibold px-2 py-1 rounded-full"
                  style={{
                    backgroundColor: statusColors[r.status]?.bg ?? "#f3f4f6",
                    color: statusColors[r.status]?.text ?? "#374151",
                  }}
                >
                  {r.status}
                </span>
              </div>
              {r.processedTime && (
                <p className="text-xs text-gray-400">Processed: {fmtDate(r.processedTime)}</p>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
}

// ─── Orders ───────────────────────────────────────────────────
function OrdersSection() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "waiting" | "paid" | "confirmed" | "cancelled" | "rejected">("all");
  useEffect(() => { setOrders(getAllOrders()); }, []);

  const refresh = () => setOrders(getAllOrders());

  const filtered = orders.filter(o => {
    const statusMatch = activeTab === "all" || o.status === activeTab;
    const searchMatch = !search || o.username.toLowerCase().includes(search.toLowerCase()) || o.id.toLowerCase().includes(search.toLowerCase());
    return statusMatch && searchMatch;
  });

  const statusColor: Record<string, { text: string; bg: string }> = {
    waiting: { text: "#f97316", bg: "#fff7ed" },
    paid: { text: "#2563eb", bg: "#eff6ff" },
    confirmed: { text: "#16a34a", bg: "#dcfce7" },
    cancelled: { text: "#6b7280", bg: "#f3f4f6" },
    rejected: { text: "#e60000", bg: "#fee2e2" },
  };

  const filterTabs = ["all", "waiting", "paid", "confirmed", "cancelled", "rejected"] as const;

  return (
    <div>
      <h2 className="text-base font-bold text-gray-800 mb-3">Order Management</h2>
      <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 shadow-sm mb-3">
        <Search className="w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by username or order ID..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 text-sm outline-none bg-transparent"
        />
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-1 flex-wrap mb-3">
        {filterTabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="text-xs px-3 py-1.5 rounded-full font-semibold"
            style={{
              backgroundColor: activeTab === tab ? "#cc0000" : "#f3f4f6",
              color: activeTab === tab ? "white" : "#374151",
            }}
          >
            {tab === "all" ? "All" : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8">No orders found</p>
      )}
      {filtered.map(o => {
        const sc = statusColor[o.status] ?? { text: "#374151", bg: "#f3f4f6" };
        const card = o.bankCard;
        return (
          <div key={o.id} className="bg-white rounded-xl shadow-sm p-4 mb-2">
            {/* Header row */}
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="text-sm font-semibold text-gray-800">{o.username}</p>
                <p className="text-xs text-gray-400 font-mono">{o.id}</p>
                <p className="text-xs text-gray-400">{fmtDate(o.createdTime)}</p>
              </div>
              <div className="text-right">
                <p className="text-base font-bold text-gray-800">${fmt(o.usdAmount || 0)}</p>
                <p className="text-xs text-gray-500">₹{(o.inrAmount || 0).toFixed(0)}</p>
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: sc.bg, color: sc.text }}
                >
                  {o.status}
                </span>
              </div>
            </div>

            {/* Bank details snapshot */}
            {card && (
              <div
                className="rounded-lg px-3 py-2 mb-2"
                style={{ backgroundColor: "#f9fafb", border: "1px solid #e5e7eb" }}
              >
                <p className="text-xs font-semibold text-gray-500 mb-1.5">Bank Details (snapshot)</p>
                {[
                  { label: "Receiver Name", value: card.receiverName },
                  { label: "Account / UPI", value: card.receiverAccount },
                  ...(card.ifsc && card.ifsc !== "N/A" ? [{ label: "IFSC", value: card.ifsc }] : []),
                  { label: "Type", value: card.receiveType },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between py-0.5">
                    <span className="text-xs text-gray-500">{label}</span>
                    <span className="text-xs font-medium text-gray-800 text-right ml-2 break-all">{value}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-1 flex-wrap mt-1">
              {o.status === "waiting" && (
                <button
                  onClick={() => { markOrderPaid(o.username, o.id); refresh(); }}
                  className="text-xs px-3 py-1.5 rounded-lg font-semibold text-white flex items-center gap-1"
                  style={{ backgroundColor: "#2563eb" }}
                >
                  <Check className="w-3 h-3" /> Paid
                </button>
              )}
              {(o.status === "waiting" || o.status === "paid") && (
                <button
                  onClick={() => { updateOrderStatus(o.username, o.id, "rejected"); refresh(); }}
                  className="text-xs px-3 py-1.5 rounded-lg font-semibold text-white flex items-center gap-1"
                  style={{ backgroundColor: "#e60000" }}
                >
                  <X className="w-3 h-3" /> Reject
                </button>
              )}
              <button
                onClick={() => { deleteOrder(o.username, o.id); refresh(); }}
                className="text-xs px-2 py-1.5 rounded-lg font-semibold text-white flex items-center gap-1"
                style={{ backgroundColor: "#374151" }}
              >
                <Trash2 className="w-3 h-3" /> Delete
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Commission ───────────────────────────────────────────────
function CommissionSection() {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [editUser, setEditUser] = useState<string | null>(null);
  const [newVal, setNewVal] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => { setUsers(getAllUsers()); }, []);

  const handle = (username: string) => {
    const n = parseFloat(newVal);
    if (isNaN(n) || n < 0) return setMsg("Invalid value");
    setUserCommission(username, n);
    setUsers(getAllUsers());
    setEditUser(null);
    setMsg(`Commission updated for ${username}`);
  };

  const allTxns = users.flatMap(u =>
    ((u.transactions || []) as Array<{ type: string; amount: number; time: string; description: string; fromUser?: string }>)
      .filter(t => t.type === "referral_commission")
      .map(t => ({ ...t, username: u.username }))
  ).sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

  return (
    <div>
      <h2 className="text-base font-bold text-gray-800 mb-4">Commission Control</h2>
      {msg && <p className="text-xs text-green-600 mb-3">{msg}</p>}

      <p className="text-xs font-semibold text-gray-500 uppercase mb-2">User Commissions</p>
      {users.map(u => (
        <div key={u.username} className="bg-white rounded-xl shadow-sm p-4 mb-2">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm font-semibold text-gray-800">{u.username}</p>
              <p className="text-xs text-gray-400">Today: ${fmt(u.todayCommission || 0)}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-gray-800">${fmt(u.totalCommission || 0)}</span>
              <button
                onClick={() => { setEditUser(u.username); setNewVal(String(u.totalCommission || 0)); setMsg(""); }}
                className="text-xs px-2 py-1 rounded-lg text-white"
                style={{ backgroundColor: "#e60000" }}
              >
                Edit
              </button>
            </div>
          </div>
          {editUser === u.username && (
            <div className="flex gap-2 mt-3">
              <input
                type="number"
                value={newVal}
                onChange={e => setNewVal(e.target.value)}
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none"
              />
              <button onClick={() => handle(u.username)} className="px-3 py-2 rounded-lg text-white text-xs font-semibold" style={{ backgroundColor: "#16a34a" }}>Save</button>
              <button onClick={() => setEditUser(null)} className="px-3 py-2 rounded-lg text-gray-600 text-xs font-semibold bg-gray-100">Cancel</button>
            </div>
          )}
        </div>
      ))}

      {allTxns.length > 0 && (
        <>
          <p className="text-xs font-semibold text-gray-500 uppercase mb-2 mt-4">Referral Commission Records</p>
          {allTxns.map((t, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm px-4 py-3 mb-2 flex justify-between items-center">
              <div>
                <p className="text-xs font-semibold text-gray-700">{t.description}</p>
                <p className="text-xs text-gray-400">Credited to: {t.username}</p>
                <p className="text-xs text-gray-400">{fmtDate(t.time)}</p>
              </div>
              <span className="text-sm font-bold text-green-600">+${fmt(t.amount)}</span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

// ─── Referrals ────────────────────────────────────────────────
function ReferralsSection() {
  const users = getAllUsers();
  const referrers = users.filter(u => (u.referrals || []).length > 0);

  return (
    <div>
      <h2 className="text-base font-bold text-gray-800 mb-4">Referral Monitoring</h2>
      {referrers.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8">No referral activity yet</p>
      )}
      {referrers.map(u => (
        <div key={u.username} className="bg-white rounded-xl shadow-sm p-4 mb-3">
          <div className="flex justify-between items-center mb-3">
            <div>
              <p className="text-sm font-semibold text-gray-800">{u.username}</p>
              <p className="text-xs text-gray-400">Code: <span className="font-mono text-red-600">{u.referralCode}</span></p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-gray-800">{(u.referrals || []).length} referral(s)</p>
              <p className="text-xs text-gray-400">Comm: ${fmt(u.totalCommission || 0)}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {(u.referrals || []).map(r => {
              const ref = users.find(x => x.username === r);
              return (
                <div key={r} className="bg-gray-50 rounded-lg px-3 py-2 text-xs">
                  <p className="font-semibold text-gray-700">{r}</p>
                  <p className="text-gray-400">{ref?.totalOrders || 0} orders</p>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Activity ─────────────────────────────────────────────────
const PROGRESS_OPTIONS: { label: string; value: UserActivity["progressLevel"] }[] = [
  { label: "10U", value: 10 },
  { label: "20U", value: 20 },
  { label: "30U", value: 30 },
  { label: "Complete", value: "complete" },
];

function ActivitySection() {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [search, setSearch] = useState("");
  const [setting, setSetting] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<Record<string, string>>({});

  useEffect(() => { setUsers(getAllUsers()); }, []);

  const refresh = () => setUsers(getAllUsers());

  const parseLevel = (raw: string): UserActivity["progressLevel"] | null => {
    if (raw === "complete") return "complete";
    const n = Number(raw);
    if (n === 10 || n === 20 || n === 30) return n;
    return null;
  };

  const handleSet = (username: string) => {
    const raw = String(setting[username] ?? "");
    const level = parseLevel(raw);
    if (level === null) return;
    setActivityProgress(username, level);
    setMsg(m => ({ ...m, [username]: `Progress set to ${raw === "complete" ? "Complete" : raw + "U"}` }));
    refresh();
    setTimeout(() => setMsg(m => ({ ...m, [username]: "" })), 2500);
  };

  const filtered = users
    .filter(u => u.username.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const aQ = (a.activity?.selfValidOrders ?? 0) + (a.activity?.validReferrals ?? 0);
      const bQ = (b.activity?.selfValidOrders ?? 0) + (b.activity?.validReferrals ?? 0);
      return bQ - aQ;
    });

  const qualifiers = users.filter(
    u => (u.activity?.selfValidOrders ?? 0) >= 2 && (u.activity?.validReferrals ?? 0) >= 2
  );

  const claimedUsers = users.filter(
    u => u.activity?.progressLevel === "complete" && u.activity?.rewardClaimed === true
  );

  return (
    <div>
      <h2 className="text-base font-bold text-gray-800 mb-3">Activity Management</h2>

      {/* Claimed Reward Users */}
      {claimedUsers.length > 0 && (
        <div className="rounded-xl mb-4 overflow-hidden" style={{ border: "1.5px solid #7c3aed" }}>
          <div
            className="px-4 py-2 flex items-center gap-2"
            style={{ backgroundColor: "#7c3aed" }}
          >
            <span className="text-white text-xs font-bold uppercase tracking-wide">
              Reward Claimed — {claimedUsers.length} user(s)
            </span>
          </div>
          {claimedUsers.map((u, i) => (
            <div
              key={u.username}
              className="flex items-center justify-between px-4 py-3 bg-white"
              style={{ borderTop: i > 0 ? "1px solid #f3f4f6" : "none" }}
            >
              <div>
                <p className="text-sm font-semibold text-gray-800">{u.username}</p>
                <p className="text-xs text-gray-400">
                  Orders: {u.activity?.selfValidOrders ?? 0}/2 &nbsp;·&nbsp;
                  Referrals: {u.activity?.validReferrals ?? 0}/2
                </p>
              </div>
              <div className="text-right">
                <span
                  className="text-xs font-bold px-2 py-1 rounded-full"
                  style={{ backgroundColor: "#f3e8ff", color: "#7c3aed" }}
                >
                  +$30.00 paid
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {qualifiers.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-2 mb-3">
          <p className="text-xs font-semibold text-green-700">
            {qualifiers.length} user(s) completed both conditions
          </p>
        </div>
      )}

      <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 shadow-sm mb-3">
        <Search className="w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search username..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 text-sm outline-none bg-transparent text-gray-700"
        />
      </div>

      {filtered.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8">No users found</p>
      )}
      {filtered.map(u => {
        const act = u.activity ?? { selfValidOrders: 0, validReferrals: 0, progressLevel: 0, rewardClaimed: false };
        const bothMet = act.selfValidOrders >= 2 && act.validReferrals >= 2;
        return (
          <div
            key={u.username}
            className="bg-white rounded-xl shadow-sm p-4 mb-2"
            style={bothMet ? { border: "1.5px solid #16a34a" } : {}}
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="text-sm font-semibold text-gray-800">{u.username}</p>
                {bothMet && (
                  <span className="text-xs bg-green-100 text-green-700 font-semibold px-2 py-0.5 rounded-full">
                    ✓ Both conditions met
                  </span>
                )}
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">
                  Progress: <span className="font-bold text-gray-800">{act.progressLevel === "complete" ? "Complete" : act.progressLevel === 0 ? "Start" : `${act.progressLevel}U`}</span>
                </p>
                {act.rewardClaimed && (
                  <span className="text-xs text-purple-600 font-semibold">Reward claimed</span>
                )}
              </div>
            </div>

            <div className="flex gap-2 mb-3">
              <div className="flex-1 rounded-lg px-3 py-2" style={{ backgroundColor: "#f9fafb", border: "1px solid #e5e7eb" }}>
                <p className="text-xs text-gray-400">Self Valid Orders</p>
                <p className="text-sm font-bold" style={{ color: act.selfValidOrders >= 2 ? "#16a34a" : "#374151" }}>
                  {act.selfValidOrders}/2
                </p>
              </div>
              <div className="flex-1 rounded-lg px-3 py-2" style={{ backgroundColor: "#f9fafb", border: "1px solid #e5e7eb" }}>
                <p className="text-xs text-gray-400">Valid Referrals</p>
                <p className="text-sm font-bold" style={{ color: act.validReferrals >= 2 ? "#16a34a" : "#374151" }}>
                  {act.validReferrals}/2
                </p>
              </div>
            </div>

            <div className="flex gap-2 items-center">
              <select
                value={setting[u.username] ?? ""}
                onChange={e => setSetting(s => ({ ...s, [u.username]: e.target.value }))}
                className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-xs outline-none"
              >
                <option value="">Set progress…</option>
                {PROGRESS_OPTIONS.map(o => (
                  <option key={String(o.value)} value={o.value === "complete" ? "complete" : String(o.value)}>{o.label}</option>
                ))}
              </select>
              <button
                onClick={() => handleSet(u.username)}
                disabled={!setting[u.username]}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                style={{ backgroundColor: setting[u.username] ? "#cc0000" : "#d1d5db" }}
              >
                Set
              </button>
            </div>
            {msg[u.username] && (
              <p className="text-xs text-green-600 font-semibold mt-1">{msg[u.username]}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Logs ─────────────────────────────────────────────────────
function LogsSection() {
  const logs = getAdminLogs();
  return (
    <div>
      <h2 className="text-base font-bold text-gray-800 mb-4">Admin Action Logs</h2>
      {logs.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8">No actions logged yet</p>
      )}
      {logs.map((l, i) => (
        <div key={i} className="bg-white rounded-xl shadow-sm px-4 py-3 mb-2">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">{l.action}</span>
            <span className="text-xs text-gray-400">{fmtDate(l.time)}</span>
          </div>
          <p className="text-xs text-gray-700 mt-1">{l.details}</p>
        </div>
      ))}
    </div>
  );
}

// ─── Main Panel ───────────────────────────────────────────────
export default function AdminPanel() {
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<Tab>("dashboard");

  useEffect(() => {
    if (!isAdminLoggedIn()) {
      setLocation("/admin");
    }
  }, []);

  const handleLogout = () => {
    adminLogout();
    setLocation("/");
  };

  const renderContent = () => {
    switch (tab) {
      case "dashboard": return <DashboardSection />;
      case "users": return <UsersSection />;
      case "balance": return <BalanceSection />;
      case "recharge": return <RechargeSection />;
      case "orders": return <OrdersSection />;
      case "commission": return <CommissionSection />;
      case "referrals": return <ReferralsSection />;
      case "activity": return <ActivitySection />;
      case "logs": return <LogsSection />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "#f5f5f5" }}>
      {/* Top bar */}
      <div
        className="w-full flex items-center justify-between px-4 pt-10 pb-3"
        style={{ backgroundColor: "#cc0000" }}
      >
        <div>
          <p className="text-white font-bold text-base">Admin Panel</p>
          <p className="text-red-200 text-xs">kiranmishra6969</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold"
          style={{ backgroundColor: "rgba(255,255,255,0.2)", color: "white" }}
        >
          <LogOut className="w-3.5 h-3.5" /> Logout
        </button>
      </div>

      {/* Tab bar */}
      <div
        className="w-full flex overflow-x-auto bg-white"
        style={{ borderBottom: "1px solid #e5e7eb", scrollbarWidth: "none" }}
      >
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className="flex-shrink-0 flex flex-col items-center gap-0.5 px-4 py-2.5 text-xs font-medium relative"
            style={{ color: tab === id ? "#cc0000" : "#6b7280", minWidth: 64 }}
          >
            <Icon className="w-4 h-4" style={{ color: tab === id ? "#cc0000" : "#9ca3af" }} />
            <span className="whitespace-nowrap">{label}</span>
            {tab === id && (
              <span
                className="absolute bottom-0 left-2 right-2 rounded-full"
                style={{ height: 2, backgroundColor: "#cc0000" }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 px-4 py-4 overflow-auto">
        {renderContent()}
      </div>
    </div>
  );
}

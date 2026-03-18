import type { UserAccount, TransactionRecord, OrderStatus, BankCard, UserActivity } from "./auth";

export const ADMIN_USERNAME = "kiranmishra6969";
const ADMIN_PASSWORD = "kiran9984930";
const ADMIN_SESSION_KEY = "rb_admin_session";
const ADMIN_LOG_KEY = "rb_admin_log";
const RECHARGE_KEY = "rb_recharges";
const USERS_KEY = "rb_users";

// ─── Admin session ────────────────────────────────────────────
export function adminLogin(username: string, password: string): boolean {
  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    localStorage.setItem(ADMIN_SESSION_KEY, "1");
    return true;
  }
  return false;
}
export function isAdminLoggedIn(): boolean {
  return localStorage.getItem(ADMIN_SESSION_KEY) === "1";
}
export function adminLogout() {
  localStorage.removeItem(ADMIN_SESSION_KEY);
}

// ─── Admin action log ─────────────────────────────────────────
export interface AdminLogEntry {
  action: string;
  details: string;
  time: string;
}
export function logAdminAction(action: string, details: string) {
  const logs = getAdminLogs();
  logs.unshift({ action, details, time: new Date().toISOString() });
  localStorage.setItem(ADMIN_LOG_KEY, JSON.stringify(logs.slice(0, 500)));
}
export function getAdminLogs(): AdminLogEntry[] {
  try { return JSON.parse(localStorage.getItem(ADMIN_LOG_KEY) || "[]"); }
  catch { return []; }
}

// ─── User helpers ─────────────────────────────────────────────
function getUsers(): UserAccount[] {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); }
  catch { return []; }
}
function saveUsers(u: UserAccount[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(u));
}

export function getAllUsers(): UserAccount[] {
  return getUsers();
}

export function addBalance(username: string, amount: number) {
  const users = getUsers();
  const idx = users.findIndex(u => u.username === username);
  if (idx === -1) return;
  users[idx].balance = (users[idx].balance || 0) + amount;
  const txn: TransactionRecord = {
    type: "recharge",
    amount,
    time: new Date().toISOString(),
    description: `Admin credited $${amount}`,
  };
  users[idx].transactions = [...(users[idx].transactions || []), txn];
  saveUsers(users);
  logAdminAction("ADD_BALANCE", `Added $${amount} to ${username}`);
}

export function deductBalance(username: string, amount: number) {
  const users = getUsers();
  const idx = users.findIndex(u => u.username === username);
  if (idx === -1) return;
  users[idx].balance = Math.max(0, (users[idx].balance || 0) - amount);
  const txn: TransactionRecord = {
    type: "recharge",
    amount: -amount,
    time: new Date().toISOString(),
    description: `Admin deducted $${amount}`,
  };
  users[idx].transactions = [...(users[idx].transactions || []), txn];
  saveUsers(users);
  logAdminAction("DEDUCT_BALANCE", `Deducted $${amount} from ${username}`);
}

export function deleteUserAccount(username: string) {
  saveUsers(getUsers().filter(u => u.username !== username));
  logAdminAction("DELETE_USER", `Deleted user ${username}`);
}

export function setUserCommission(username: string, totalCommission: number) {
  const users = getUsers();
  const idx = users.findIndex(u => u.username === username);
  if (idx === -1) return;
  users[idx].totalCommission = totalCommission;
  saveUsers(users);
  logAdminAction("SET_COMMISSION", `Set commission to $${totalCommission} for ${username}`);
}

// ─── Recharge requests ────────────────────────────────────────
export type RechargeStatus = "waiting" | "success" | "recharge successful" | "failure" | "closed";

export interface RechargeRequest {
  id: string;
  username: string;
  amount: number;
  trxId?: string;
  status: RechargeStatus;
  createdTime: string;
  processedTime?: string;
}

export function getRechargeRequests(): RechargeRequest[] {
  try { return JSON.parse(localStorage.getItem(RECHARGE_KEY) || "[]"); }
  catch { return []; }
}
function saveRechargeRequests(r: RechargeRequest[]) {
  localStorage.setItem(RECHARGE_KEY, JSON.stringify(r));
}
export function submitRechargeRequest(username: string, amount: number) {
  const requests = getRechargeRequests();
  requests.unshift({
    id: `RCH-${Date.now()}`,
    username,
    amount,
    status: "waiting",
    createdTime: new Date().toISOString(),
  });
  saveRechargeRequests(requests);
}
// User: confirm payment (enter TRX ID)
export function confirmRechargePayment(id: string, trxId: string) {
  const requests = getRechargeRequests();
  const idx = requests.findIndex(r => r.id === id);
  if (idx === -1) return;
  requests[idx].trxId = trxId;
  requests[idx].status = "success";
  saveRechargeRequests(requests);
}
// User: quit / cancel
export function quitRecharge(id: string) {
  const requests = getRechargeRequests();
  const idx = requests.findIndex(r => r.id === id);
  if (idx === -1) return;
  requests[idx].status = "closed";
  saveRechargeRequests(requests);
}
// Admin: approve → set "recharge successful" + add balance
export function approveRecharge(id: string) {
  const requests = getRechargeRequests();
  const idx = requests.findIndex(r => r.id === id);
  if (idx === -1) return;
  requests[idx].status = "recharge successful";
  requests[idx].processedTime = new Date().toISOString();
  addBalance(requests[idx].username, requests[idx].amount);
  saveRechargeRequests(requests);
  logAdminAction("APPROVE_RECHARGE", `Approved ${id} for ${requests[idx].username} ($${requests[idx].amount})`);
}
// Admin: reject → set "failure"
export function rejectRecharge(id: string) {
  const requests = getRechargeRequests();
  const idx = requests.findIndex(r => r.id === id);
  if (idx === -1) return;
  requests[idx].status = "failure";
  requests[idx].processedTime = new Date().toISOString();
  saveRechargeRequests(requests);
  logAdminAction("REJECT_RECHARGE", `Rejected recharge ${id}`);
}

// ─── Orders ───────────────────────────────────────────────────
export interface OrderRecord {
  id: string;
  username: string;
  usdAmount: number;
  inrAmount: number;
  fundingType: string;
  fundingRate?: number;
  bankCard?: BankCard;
  status: OrderStatus;
  createdTime: string;
  confirmedTime?: string;
}

export function getAllOrders(): OrderRecord[] {
  const orders: OrderRecord[] = [];
  getUsers().forEach(u => {
    ((u.orders || []) as OrderRecord[]).forEach(o => {
      orders.push({ ...o, username: u.username });
    });
  });
  return orders.sort((a, b) =>
    new Date(b.createdTime).getTime() - new Date(a.createdTime).getTime()
  );
}

// Admin marks an order as "paid" — user then sees a Confirm button
export function markOrderPaid(username: string, orderId: string) {
  const users = getUsers();
  const idx = users.findIndex(u => u.username === username);
  if (idx === -1) return;
  const orders = (users[idx].orders || []) as OrderRecord[];
  const oIdx = orders.findIndex(o => o.id === orderId);
  if (oIdx === -1) return;
  orders[oIdx].status = "paid";
  users[idx].orders = orders;
  saveUsers(users);
  logAdminAction("MARK_PAID", `Marked order ${orderId} as paid (${username})`);
}

export function updateOrderStatus(
  username: string,
  orderId: string,
  status: OrderStatus
) {
  const users = getUsers();
  const idx = users.findIndex(u => u.username === username);
  if (idx === -1) return;
  const orders = (users[idx].orders || []) as OrderRecord[];
  const oIdx = orders.findIndex(o => o.id === orderId);
  if (oIdx === -1) return;
  orders[oIdx].status = status;
  users[idx].orders = orders;
  saveUsers(users);
  logAdminAction("UPDATE_ORDER", `Set order ${orderId} → ${status} (${username})`);
}

export function deleteOrder(username: string, orderId: string) {
  const users = getUsers();
  const idx = users.findIndex(u => u.username === username);
  if (idx === -1) return;
  users[idx].orders = ((users[idx].orders || []) as OrderRecord[]).filter(
    o => o.id !== orderId
  );
  saveUsers(users);
  logAdminAction("DELETE_ORDER", `Deleted order ${orderId} (${username})`);
}

// ─── Activity progress ────────────────────────────────────────
export function setActivityProgress(
  username: string,
  level: UserActivity["progressLevel"]
) {
  const users = getUsers();
  const idx = users.findIndex(u => u.username === username);
  if (idx === -1) return;
  const existing = users[idx].activity ?? {
    selfValidOrders: 0,
    validReferrals: 0,
    progressLevel: 0,
    rewardClaimed: false,
  };
  users[idx].activity = { ...existing, progressLevel: level };
  saveUsers(users);
  logAdminAction("SET_ACTIVITY_PROGRESS", `Set ${username} activity progress → ${level}`);
}

// ─── Dashboard stats ──────────────────────────────────────────
export function getDashboardStats() {
  const users = getUsers();
  const orders = getAllOrders();
  const today = new Date().toDateString();
  return {
    totalUsers: users.length,
    totalOrders: orders.length,
    todayOrders: orders.filter(
      o => new Date(o.createdTime).toDateString() === today
    ).length,
    totalRevenue: orders
      .filter(o => o.status === "approved")
      .reduce((s, o) => s + (o.usdAmount || 0), 0),
    totalCommission: users.reduce(
      (s, u) => s + (u.totalCommission || 0),
      0
    ),
  };
}

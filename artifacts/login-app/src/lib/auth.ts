export interface UserActivity {
  selfValidOrders: number;
  validReferrals: number;
  progressLevel: 0 | 10 | 20 | 30 | "complete";
  rewardClaimed: boolean;
}

const DEFAULT_ACTIVITY: UserActivity = {
  selfValidOrders: 0,
  validReferrals: 0,
  progressLevel: 0,
  rewardClaimed: false,
};

export interface TransactionRecord {
  type: "referral_commission" | "order" | "recharge";
  fromUser?: string;
  amount: number;
  time: string;
  description: string;
}

export interface SerialBill {
  id: string;
  orderId: string;
  amount: number;
  inrAmount: number;
  fundType: string;
  fundRate: number;
  paymentMode: "India Card" | "UPI" | "Business Account";
  bankDetails: BankCard;
  timestamp: string;
  status: "confirmed";
}

export interface RewardBill {
  id: string;
  amount: number;
  type: "commission" | "bonus";
  sourceUser?: string;
  relatedOrderId?: string;
  timestamp: string;
}

export interface BankCard {
  receiverName: string;
  receiverAccount: string;
  ifsc: string;
  receiveType: "India Card" | "UPI" | "Business Account";
  creationTime: string;
}

export type OrderStatus = "waiting" | "paid" | "confirmed" | "cancelled" | "rejected";

export interface OrderRecord {
  id: string;
  usdAmount: number;
  inrAmount: number;
  fundingType: string;
  fundingRate: number;
  bankCard: BankCard;
  status: OrderStatus;
  createdTime: string;
  confirmedTime?: string;
}

export interface UserAccount {
  username: string;
  email: string;
  password: string;
  inviteCode: string;
  referralCode: string;
  referredBy: string;
  referrals: string[];
  createdTime: string;
  balance: number;
  todayOrders: number;
  totalOrders: number;
  todayOrderAmount: number;
  orderAmount: number;
  todayCommission: number;
  totalCommission: number;
  totalEarnings: number;
  bankCard: BankCard | null;
  orders: OrderRecord[];
  transactions: TransactionRecord[];
  serialBills: SerialBill[];
  rewardBills: RewardBill[];
  activity: UserActivity;
}

const USERS_KEY = "rb_users";
const SESSION_KEY = "rb_session";

function getUsers(): UserAccount[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveUsers(users: UserAccount[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function generateReferralCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  do {
    code = Array.from({ length: 5 }, () =>
      chars[Math.floor(Math.random() * chars.length)]
    ).join("");
  } while (getUsers().some((u) => u.referralCode === code));
  return code;
}

/**
 * Ensure the user has a referral code. If not, generate + save one.
 * Returns the (possibly newly created) referral code.
 */
export function ensureReferralCode(username: string): string {
  const users = getUsers();
  const idx = users.findIndex((u) => u.username === username);
  if (idx === -1) return "";
  if (users[idx].referralCode) return users[idx].referralCode;
  const code = generateReferralCode();
  users[idx].referralCode = code;
  saveUsers(users);
  return code;
}

export function getUser(username: string): UserAccount | null {
  return getUsers().find((u) => u.username === username) ?? null;
}

export function getUserByReferralCode(code: string): UserAccount | null {
  return getUsers().find((u) => u.referralCode === code) ?? null;
}

export function usernameExists(username: string): boolean {
  return getUsers().some(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );
}

export function registerUser(
  username: string,
  email: string,
  password: string,
  inviteCode: string
): { success: boolean; error?: string } {
  if (usernameExists(username)) {
    return { success: false, error: "Username already exists" };
  }

  const referralCode = generateReferralCode();

  const newUser: UserAccount = {
    username,
    email,
    password,
    inviteCode,
    referralCode,
    referredBy: "",
    referrals: [],
    createdTime: new Date().toISOString(),
    balance: 0,
    todayOrders: 0,
    totalOrders: 0,
    todayOrderAmount: 0,
    orderAmount: 0,
    todayCommission: 0,
    totalCommission: 0,
    totalEarnings: 0,
    bankCard: null,
    orders: [],
    transactions: [],
    serialBills: [],
    rewardBills: [],
    activity: { ...DEFAULT_ACTIVITY },
  };

  const users = getUsers();

  // Link referrer if invite code matches a referral code
  if (inviteCode) {
    const referrerIdx = users.findIndex((u) => u.referralCode === inviteCode);
    if (referrerIdx !== -1) {
      newUser.referredBy = inviteCode;
      users[referrerIdx].referrals = [
        ...(users[referrerIdx].referrals || []),
        username,
      ];
    }
  }

  users.push(newUser);
  saveUsers(users);
  return { success: true };
}

export function loginUser(
  username: string,
  password: string
): { success: boolean; error?: string } {
  const user = getUsers().find(
    (u) => u.username === username && u.password === password
  );
  if (!user) {
    return { success: false, error: "Invalid username or password" };
  }
  localStorage.setItem(SESSION_KEY, username);
  return { success: true };
}

export function getSession(): string | null {
  return localStorage.getItem(SESSION_KEY);
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function updateUser(username: string, updates: Partial<UserAccount>) {
  const users = getUsers();
  const idx = users.findIndex((u) => u.username === username);
  if (idx !== -1) {
    users[idx] = { ...users[idx], ...updates };
    saveUsers(users);
  }
}

// ─── Bank card helpers ────────────────────────────────────────
export function getBankCard(username: string): BankCard | null {
  return getUser(username)?.bankCard ?? null;
}

export function saveBankCard(username: string, card: BankCard) {
  updateUser(username, { bankCard: card });
}

export function deleteBankCard(username: string) {
  updateUser(username, { bankCard: null });
}

// ─── Order helpers ────────────────────────────────────────────

/**
 * Create a new order.
 * Deducts the order amount from user balance immediately.
 * Order starts with status "waiting" — stats are NOT updated yet.
 * Stats and commission are only applied when the order is confirmed.
 */
export function createOrder(
  username: string,
  order: Omit<OrderRecord, "id" | "createdTime" | "status" | "confirmedTime">
): { success: boolean; error?: string } {
  const user = getUser(username);
  if (!user) return { success: false, error: "User not found" };
  if ((user.balance || 0) <= 0) return { success: false, error: "Insufficient balance" };

  const newOrder: OrderRecord = {
    ...order,
    id: `ORD-${Date.now()}`,
    status: "waiting",
    createdTime: new Date().toISOString(),
  };

  const orders = [...(user.orders || []), newOrder];
  const newBalance = Math.max(0, (user.balance || 0) - order.usdAmount);
  updateUser(username, { orders, balance: newBalance });
  return { success: true };
}

/**
 * User cancels a "waiting" order — refunds amount back to balance.
 */
export function cancelOrder(username: string, orderId: string) {
  const user = getUser(username);
  if (!user) return;
  const orders = [...(user.orders || [])] as OrderRecord[];
  const oIdx = orders.findIndex(o => o.id === orderId);
  if (oIdx === -1 || orders[oIdx].status !== "waiting") return;

  const refund = orders[oIdx].usdAmount;
  orders[oIdx].status = "cancelled";
  const newBalance = (user.balance || 0) + refund;
  updateUser(username, { orders, balance: newBalance });
}

/**
 * Recalculate activity stats for a user (selfValidOrders) and
 * update their referrer's validReferrals count. Call after any order confirmation.
 */
function refreshUserActivity(username: string) {
  const users = getUsers();
  const idx = users.findIndex(u => u.username === username);
  if (idx === -1) return;

  const selfValidOrders = (users[idx].orders || [])
    .filter(o => o.status === "confirmed" && o.usdAmount >= 100).length;

  users[idx].activity = {
    ...(users[idx].activity || DEFAULT_ACTIVITY),
    selfValidOrders,
  };

  // Update referrer's validReferrals
  const referredBy = users[idx].referredBy;
  if (referredBy) {
    const referrerIdx = users.findIndex(u => u.referralCode === referredBy);
    if (referrerIdx !== -1) {
      const validReferrals = (users[referrerIdx].referrals || []).filter(refName => {
        const ref = users.find(u => u.username === refName);
        if (!ref) return false;
        return (ref.orders || []).filter(o => o.status === "confirmed" && o.usdAmount >= 100).length >= 2;
      }).length;

      users[referrerIdx].activity = {
        ...(users[referrerIdx].activity || DEFAULT_ACTIVITY),
        validReferrals,
      };
    }
  }

  saveUsers(users);
}

/**
 * User confirms a "paid" order.
 * Updates stats based on confirmed orders only, then applies referral commission.
 */
export function confirmOrder(username: string, orderId: string) {
  const user = getUser(username);
  if (!user) return;
  const orders = [...(user.orders || [])] as OrderRecord[];
  const oIdx = orders.findIndex(o => o.id === orderId);
  if (oIdx === -1 || orders[oIdx].status !== "paid") return;

  const now = new Date().toISOString();
  orders[oIdx].status = "confirmed";
  orders[oIdx].confirmedTime = now;

  const confirmed = orders.filter(o => o.status === "confirmed");
  const todayStr = new Date().toDateString();
  const todayConfirmed = confirmed.filter(
    o => new Date(o.confirmedTime || o.createdTime).toDateString() === todayStr
  );

  const confirmedOrder = orders[oIdx];
  const newBill: SerialBill = {
    id: `SBILL-${Date.now()}`,
    orderId: confirmedOrder.id,
    amount: confirmedOrder.usdAmount,
    inrAmount: confirmedOrder.inrAmount,
    fundType: confirmedOrder.fundingType,
    fundRate: confirmedOrder.fundingRate,
    paymentMode: (confirmedOrder.bankCard?.receiveType ?? "UPI") as SerialBill["paymentMode"],
    bankDetails: confirmedOrder.bankCard as BankCard,
    timestamp: now,
    status: "confirmed",
  };

  updateUser(username, {
    orders,
    totalOrders: confirmed.length,
    todayOrders: todayConfirmed.length,
    orderAmount: confirmed.reduce((s, o) => s + o.usdAmount, 0),
    todayOrderAmount: todayConfirmed.reduce((s, o) => s + o.usdAmount, 0),
    serialBills: [...(user.serialBills || []), newBill],
  });

  applyReferralCommission(username, confirmedOrder.usdAmount, confirmedOrder.id);
  refreshUserActivity(username);
}

/**
 * Apply referral commission to the referrer after a referred user confirms an order.
 * Only applies for first 10 confirmed orders.
 * Commission = 0.05% of order amount.
 */
export function applyReferralCommission(
  referredUsername: string,
  orderAmount: number,
  relatedOrderId?: string
) {
  const users = getUsers();
  const referredUser = users.find((u) => u.username === referredUsername);
  if (!referredUser || !referredUser.referredBy) return;

  // Count confirmed orders for this user — commission only on first 10
  const confirmedCount = ((referredUser.orders || []) as OrderRecord[])
    .filter(o => o.status === "confirmed").length;
  if (confirmedCount > 10) return;

  const referrerIdx = users.findIndex(
    (u) => u.referralCode === referredUser.referredBy
  );
  if (referrerIdx === -1) return;

  const commission = parseFloat((orderAmount * 0.0005).toFixed(4));
  const now = new Date().toISOString();

  const txn: TransactionRecord = {
    type: "referral_commission",
    fromUser: referredUsername,
    amount: commission,
    time: now,
    description: `Referral Commission from ${referredUsername}`,
  };

  const rewardBill: RewardBill = {
    id: `RBILL-${Date.now()}`,
    amount: commission,
    type: "commission",
    sourceUser: referredUsername,
    relatedOrderId,
    timestamp: now,
  };

  users[referrerIdx].balance = (users[referrerIdx].balance || 0) + commission;
  users[referrerIdx].totalCommission =
    (users[referrerIdx].totalCommission || 0) + commission;
  users[referrerIdx].totalEarnings =
    (users[referrerIdx].totalEarnings || 0) + commission;
  users[referrerIdx].todayCommission =
    (users[referrerIdx].todayCommission || 0) + commission;
  users[referrerIdx].transactions = [
    ...(users[referrerIdx].transactions || []),
    txn,
  ];
  users[referrerIdx].rewardBills = [
    ...(users[referrerIdx].rewardBills || []),
    rewardBill,
  ];

  saveUsers(users);
}

/**
 * Claim the 30 USDT activity reward.
 * Only works if progressLevel = "complete" and rewardClaimed = false.
 */
export function claimActivityReward(username: string): boolean {
  const users = getUsers();
  const idx = users.findIndex(u => u.username === username);
  if (idx === -1) return false;

  const activity = users[idx].activity || DEFAULT_ACTIVITY;
  if (activity.progressLevel !== "complete" || activity.rewardClaimed) return false;

  const now = new Date().toISOString();
  const reward: RewardBill = {
    id: `RBILL-ACT-${Date.now()}`,
    amount: 30,
    type: "bonus",
    timestamp: now,
  };

  users[idx].balance = (users[idx].balance || 0) + 30;
  users[idx].rewardBills = [...(users[idx].rewardBills || []), reward];
  users[idx].activity = { ...activity, rewardClaimed: true };

  saveUsers(users);
  return true;
}

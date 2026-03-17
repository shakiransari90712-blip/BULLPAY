export interface TransactionRecord {
  type: "referral_commission" | "order" | "recharge";
  fromUser?: string;
  amount: number;
  time: string;
  description: string;
}

export interface BankCard {
  receiverName: string;
  receiverAccount: string;
  ifsc: string;
  receiveType: "India Card" | "UPI" | "Business Account";
  creationTime: string;
}

export interface OrderRecord {
  id: string;
  usdAmount: number;
  inrAmount: number;
  fundingType: string;
  fundingRate: number;
  bankCard: BankCard;
  status: "pending" | "approved" | "cancelled" | "rejected";
  createdTime: string;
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
  bankCard: BankCard | null;
  orders: OrderRecord[];
  transactions: TransactionRecord[];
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
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  do {
    code = Array.from({ length: 5 }, () =>
      chars[Math.floor(Math.random() * chars.length)]
    ).join("");
  } while (getUsers().some((u) => u.referralCode === code));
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
    orders: [],
    transactions: [],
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
export function saveOrder(username: string, order: Omit<OrderRecord, "id" | "createdTime" | "status">) {
  const user = getUser(username);
  if (!user) return;
  const newOrder: OrderRecord = {
    ...order,
    id: `ORD-${Date.now()}`,
    status: "pending",
    createdTime: new Date().toISOString(),
  };
  const orders = [...(user.orders || []), newOrder];
  const totalOrders = orders.length;
  const todayStr = new Date().toDateString();
  const todayOrders = orders.filter(
    o => new Date(o.createdTime).toDateString() === todayStr
  ).length;
  const todayOrderAmount = orders
    .filter(o => new Date(o.createdTime).toDateString() === todayStr)
    .reduce((s, o) => s + o.usdAmount, 0);
  const orderAmount = orders.reduce((s, o) => s + o.usdAmount, 0);
  updateUser(username, { orders, totalOrders, todayOrders, todayOrderAmount, orderAmount });
}

/**
 * Call this after a referred user completes an order.
 * Only applies commission for the first 10 deals.
 */
export function applyReferralCommission(
  referredUsername: string,
  orderAmount: number
) {
  const users = getUsers();
  const referredUser = users.find((u) => u.username === referredUsername);
  if (!referredUser || !referredUser.referredBy) return;

  // Only first 10 deals
  if (referredUser.totalOrders > 10) return;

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

  users[referrerIdx].balance = (users[referrerIdx].balance || 0) + commission;
  users[referrerIdx].totalCommission =
    (users[referrerIdx].totalCommission || 0) + commission;
  users[referrerIdx].todayCommission =
    (users[referrerIdx].todayCommission || 0) + commission;
  users[referrerIdx].transactions = [
    ...(users[referrerIdx].transactions || []),
    txn,
  ];

  saveUsers(users);
}

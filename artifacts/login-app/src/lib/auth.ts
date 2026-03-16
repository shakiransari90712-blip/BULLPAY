export interface UserAccount {
  username: string;
  email: string;
  password: string;
  inviteCode: string;
  createdTime: string;
  balance: number;
  todayOrders: number;
  totalOrders: number;
  todayOrderAmount: number;
  orderAmount: number;
  todayCommission: number;
  totalCommission: number;
  orders: unknown[];
  transactions: unknown[];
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

export function getUser(username: string): UserAccount | null {
  return getUsers().find((u) => u.username === username) ?? null;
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
  const newUser: UserAccount = {
    username,
    email,
    password,
    inviteCode,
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

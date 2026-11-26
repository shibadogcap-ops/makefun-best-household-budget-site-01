// Kakeibo Ledger — state store
// Plain synchronous module. Persists the whole app state to localStorage so
// ledger edits survive reloads; falls back to seed data from data.js.

import {
  CATEGORIES,
  SEED_TRANSACTIONS,
  BUDGETS,
  GOALS,
  BILLS,
} from "./data.js";

export const MONTH = "2026-11";
export const MONTH_LABEL = "November 2026";

const STORAGE_KEY = "kakeibo-ledger-v1";

let state = null;

function seedState() {
  const budgets = {};
  for (const b of BUDGETS) budgets[b.category] = b.amount;
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets,
    goals: GOALS.map((g) => ({ ...g })),
    bills: BILLS.map((b) => ({ ...b })),
  };
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be unavailable (private mode); keep state in memory.
  }
}

function load() {
  if (state) return state;
  let loaded = null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) loaded = JSON.parse(raw);
  } catch {
    loaded = null;
  }
  state = loaded || seedState();
  if (!loaded) save();
  return state;
}

export function getState() {
  return load();
}

export function addTransaction(tx) {
  const s = load();
  const id = "t" + String(
    Math.max(0, ...s.transactions.map((t) => parseInt(t.id.slice(1), 10) || 0)) + 1
  ).padStart(3, "0");
  const entry = { id, ...tx };
  s.transactions.push(entry);
  save();
  return id;
}

export function deleteTransaction(id) {
  const s = load();
  s.transactions = s.transactions.filter((t) => t.id !== id);
  save();
}

export function setBudget(categoryId, amount) {
  const s = load();
  s.budgets[categoryId] = amount;
  save();
}

export function addToGoal(name, amount) {
  const s = load();
  const goal = s.goals.find((g) => g.name === name);
  if (goal) {
    goal.saved += amount;
    save();
  }
  return goal;
}

export function resetData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  state = seedState();
  save();
  return state;
}

// Transactions whose date falls in the given "YYYY-MM" month.
export function monthTransactions(s, month = MONTH) {
  return s.transactions.filter((t) => t.date.startsWith(month));
}

export function sumByCategory(txs) {
  const sums = {};
  for (const t of txs) {
    sums[t.category] = (sums[t.category] || 0) + t.amount;
  }
  return sums;
}

// Income vs expense is determined by the transaction's category kind;
// amounts are stored as positive yen in both cases.
const KIND_BY_CATEGORY = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c.kind])
);

export function totals(txs) {
  let income = 0;
  let expenses = 0;
  for (const t of txs) {
    if (KIND_BY_CATEGORY[t.category] === "income") income += t.amount;
    else expenses += t.amount;
  }
  return { income, expenses, balance: income - expenses };
}

export function fmt(n) {
  return "¥" + Number(n || 0).toLocaleString("en-US");
}

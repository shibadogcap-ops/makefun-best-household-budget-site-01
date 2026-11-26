// Kakeibo Ledger — view templates.
// Each view is a pure function of app state returning an HTML string.
// All figures are computed live from state via the store helpers.

import { CATEGORIES } from "./data.js";
import {
  MONTH,
  MONTH_LABEL,
  monthTransactions,
  totals,
  sumByCategory,
  fmt,
} from "./store.js";
import { barChart, donutChart, progressBar } from "./charts.js";

const KIND_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
const EXPENSE_CATEGORIES = CATEGORIES.filter((c) => c.kind === "expense");
const INCOME_CATEGORIES = CATEGORIES.filter((c) => c.kind === "income");

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function catOf(id) {
  return KIND_BY_ID[id] || { id, label: id, color: "#999", kind: "expense" };
}

function isExpense(tx) {
  return catOf(tx.category).kind !== "income";
}

function expenseSums(txs) {
  return sumByCategory(txs.filter(isExpense));
}

function signedAmount(tx) {
  const sign = catOf(tx.category).kind === "income" ? "+" : "−";
  return `<span class="amount ${catOf(tx.category).kind === "income" ? "in" : "out"}">${sign}${fmt(tx.amount)}</span>`;
}

function txRow(tx, deletable = false) {
  const cat = catOf(tx.category);
  return (
    `<li class="tx" data-cat="${esc(tx.category)}">` +
    `<span class="cat-dot" style="background:${cat.color}"></span>` +
    `<span class="tx-cat">${esc(cat.label)}</span>` +
    `<span class="tx-note">${esc(tx.note || "")}</span>` +
    signedAmount(tx) +
    (deletable
      ? `<button type="button" class="del" data-del="${esc(tx.id)}" aria-label="Delete entry">✕</button>`
      : "") +
    `</li>`
  );
}

// --- dashboard -------------------------------------------------------------

export function dashboardView(state) {
  const txs = monthTransactions(state);
  const { income, expenses, balance } = totals(txs);
  const savingsRate = income > 0 ? (balance / income) * 100 : 0;

  // Budget health — one row per expense category.
  const sums = expenseSums(txs);
  const budgetRows = EXPENSE_CATEGORIES.map((cat) => {
    const spent = sums[cat.id] || 0;
    const budget = state.budgets[cat.id] || 0;
    const pct = budget > 0 ? (spent / budget) * 100 : spent > 0 ? 100 : 0;
    const over = spent > budget;
    const color = over ? "#d64545" : cat.color;
    return (
      `<div class="row ${over ? "over" : ""}">` +
      `<span class="cat-dot" style="background:${cat.color}"></span>` +
      `<span class="row-label">${esc(cat.label)}</span>` +
      `<span class="row-fig">${fmt(spent)} of ${fmt(budget)}</span>` +
      progressBar(pct, color) +
      (over ? `<span class="badge">over</span>` : "") +
      `</div>`
    );
  }).join("");

  // Last 7 days — Nov 20–26 daily expense totals.
  const days = [];
  for (let d = 20; d <= 26; d++) {
    const date = `2026-11-${String(d).padStart(2, "0")}`;
    const dayTotal = txs
      .filter((t) => t.date === date && isExpense(t))
      .reduce((sum, t) => sum + t.amount, 0);
    days.push({ label: `${d}`, value: dayTotal, color: "#4e79a7", display: fmt(dayTotal) });
  }

  // Where it went — donut of November expenses by category.
  const donutSlices = EXPENSE_CATEGORIES.map((cat) => ({
    label: cat.label,
    value: sums[cat.id] || 0,
    color: cat.color,
  }));

  // Recent entries — newest 6 transactions this month.
  const recent = [...txs]
    .sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)))
    .slice(0, 6)
    .map((t) => txRow(t))
    .join("");

  // Coming up — next 3 bills by dueDay after the 26th, wrapping to next month.
  const today = 26;
  const upcoming = state.bills
    .filter((b) => b.dueDay > today)
    .sort((a, b) => a.dueDay - b.dueDay);
  const wrap = state.bills
    .filter((b) => b.dueDay <= today)
    .sort((a, b) => a.dueDay - b.dueDay)
    .map((b) => ({ ...b, nextMonth: true }));
  const coming = [...upcoming, ...wrap].slice(0, 3);
  const comingItems = coming
    .map((b) => {
      const when = b.nextMonth ? "Dec" : "Nov";
      return (
        `<li class="tx">` +
        `<span class="tx-note">${esc(b.name)}</span>` +
        `<span class="tx-cat">${when} ${b.dueDay}</span>` +
        `<span class="amount out">${fmt(b.amount)}</span>` +
        `</li>`
      );
    })
    .join("");

  // Savings goals strip.
  const goalCards = state.goals
    .map((g) => {
      const pct = g.target > 0 ? (g.saved / g.target) * 100 : 0;
      return (
        `<div class="card goal-card">` +
        `<h3>${esc(g.name)}</h3>` +
        `<p class="goal-fig">${fmt(g.saved)} of ${fmt(g.target)}</p>` +
        progressBar(pct, "#2e9e4f") +
        `</div>`
      );
    })
    .join("");

  return `
<section class="dashboard">
  <div class="grid stats">
    <div class="card stat"><span class="stat-label">Income</span><span class="stat-value">${fmt(income)}</span></div>
    <div class="card stat"><span class="stat-label">Spent</span><span class="stat-value">${fmt(expenses)}</span></div>
    <div class="card stat"><span class="stat-label">Left to spend</span><span class="stat-value">${fmt(balance)}</span></div>
    <div class="card stat"><span class="stat-label">Savings rate</span><span class="stat-value">${savingsRate.toFixed(1)}%</span></div>
  </div>

  <div class="grid two-col">
    <section class="card">
      <h2>Budget health</h2>
      <div class="rows">${budgetRows}</div>
    </section>

    <section class="card">
      <h2>Savings goals</h2>
      <div class="grid goals">${goalCards}</div>
    </section>

    <section class="card">
      <h2>Last 7 days</h2>
      ${barChart(days)}
    </section>

    <section class="card">
      <h2>Where it went</h2>
      ${donutChart(donutSlices, { centerLabel: "Nov spending" })}
      <ul class="legend">
        ${donutSlices
          .filter((s) => s.value > 0)
          .map(
            (s) =>
              `<li><span class="cat-dot" style="background:${s.color}"></span>${esc(s.label)} <span class="muted">${fmt(s.value)}</span></li>`
          )
          .join("")}
      </ul>
    </section>

    <section class="card">
      <h2>Recent entries</h2>
      <ul class="tx-list">${recent}</ul>
    </section>

    <section class="card">
      <h2>Coming up</h2>
      <ul class="tx-list">${comingItems}</ul>
    </section>
  </div>
</section>`;
}

// --- transactions ----------------------------------------------------------

export function transactionsView(state) {
  const txs = monthTransactions(state);
  const { income, expenses, balance } = totals(txs);

  const filters = [
    `<a href="#" class="chip active" data-filter="all">All</a>`,
    ...CATEGORIES.map(
      (c) =>
        `<a href="#" class="chip" data-filter="${c.id}"><span class="cat-dot" style="background:${c.color}"></span>${esc(c.label)}</a>`
    ),
  ].join("");

  const byDate = new Map();
  for (const t of [...txs].sort((a, b) =>
    a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)
  )) {
    if (!byDate.has(t.date)) byDate.set(t.date, []);
    byDate.get(t.date).push(t);
  }

  const groups = [...byDate.entries()]
    .map(
      ([date, list]) =>
        `<section class="tx-group">` +
        `<h3 class="tx-date">${date}</h3>` +
        `<ul class="tx-list">${list.map((t) => txRow(t, true)).join("")}</ul>` +
        `</section>`
    )
    .join("");

  const categoryOptions = EXPENSE_CATEGORIES.map(
    (c) => `<option value="${c.id}">${esc(c.label)}</option>`
  ).join("");

  return `
<section class="transactions">
  <header class="page-head card">
    <h1>${MONTH_LABEL}</h1>
    <div class="grid stats">
      <div class="stat"><span class="stat-label">Income</span><span class="stat-value">${fmt(income)}</span></div>
      <div class="stat"><span class="stat-label">Expenses</span><span class="stat-value">${fmt(expenses)}</span></div>
      <div class="stat"><span class="stat-label">Balance</span><span class="stat-value ${balance < 0 ? "over" : ""}">${fmt(balance)}</span></div>
    </div>
  </header>

  <nav class="filters" aria-label="Filter by category">${filters}</nav>

  <div class="tx-groups">${groups}</div>

  <section class="card">
    <h2>Add an entry</h2>
    <form id="tx-form" class="form">
      <div class="field">
        <label for="tx-date">Date</label>
        <input type="date" id="tx-date" name="date" value="${MONTH}-26" required>
      </div>
      <div class="field">
        <label for="tx-type">Type</label>
        <select id="tx-type" name="type">
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
      </div>
      <div class="field">
        <label for="tx-category">Category</label>
        <select id="tx-category" name="category">${categoryOptions}</select>
      </div>
      <div class="field">
        <label for="tx-amount">Amount (¥)</label>
        <input type="number" id="tx-amount" name="amount" min="1" step="1" required>
      </div>
      <div class="field">
        <label for="tx-note">Note</label>
        <input type="text" id="tx-note" name="note" placeholder="What was it for?">
      </div>
      <button type="submit" class="btn">Add entry</button>
    </form>
  </section>
</section>`;
}

// --- budgets ---------------------------------------------------------------

export function budgetsView(state) {
  const txs = monthTransactions(state);
  const sums = expenseSums(txs);

  let totalBudget = 0;
  let totalSpent = 0;

  const rows = EXPENSE_CATEGORIES.map((cat) => {
    const spent = sums[cat.id] || 0;
    const budget = state.budgets[cat.id] || 0;
    totalBudget += budget;
    totalSpent += spent;
    const pct = budget > 0 ? (spent / budget) * 100 : spent > 0 ? 100 : 0;
    const diff = budget - spent;
    const status =
      diff >= 0
        ? `<span class="muted">${fmt(diff)} left</span>`
        : `<span class="over">${fmt(-diff)} over</span>`;
    return (
      `<tr class="${diff < 0 ? "over" : ""}">` +
      `<td><span class="cat-dot" style="background:${cat.color}"></span>${esc(cat.label)}</td>` +
      `<td class="num">${fmt(spent)}</td>` +
      `<td class="num"><input type="number" min="0" step="100" data-budget="${cat.id}" value="${budget}"></td>` +
      `<td class="bar-cell">${progressBar(pct, diff < 0 ? "#d64545" : cat.color)}</td>` +
      `<td class="num">${status}</td>` +
      `</tr>`
    );
  }).join("");

  const diffTotal = totalBudget - totalSpent;

  return `
<section class="budgets">
  <header class="page-head card">
    <h1>Budgets — ${MONTH_LABEL}</h1>
    <div class="grid stats">
      <div class="stat"><span class="stat-label">Total budget</span><span class="stat-value">${fmt(totalBudget)}</span></div>
      <div class="stat"><span class="stat-label">Total spent</span><span class="stat-value">${fmt(totalSpent)}</span></div>
      <div class="stat"><span class="stat-label">Difference</span><span class="stat-value ${diffTotal < 0 ? "over" : ""}">${fmt(diffTotal)}</span></div>
    </div>
    <p class="muted">Budgets save automatically as you edit them.</p>
  </header>

  <section class="card">
    <table class="table">
      <thead>
        <tr><th>Category</th><th>Spent</th><th>Budget</th><th></th><th>Status</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  </section>
</section>`;
}

// --- plan ------------------------------------------------------------------

const ORDINALS = [
  "th", "st", "nd", "rd", "th", "th", "th", "th", "th", "th",
  "th", "th", "th", "th", "th", "th", "th", "th", "th", "th",
  "th", "st", "nd", "rd", "th", "th", "th", "th", "th", "th",
  "st",
];

function ordinalDay(day) {
  return `the ${day}${ORDINALS[day] || "th"}`;
}

export function planView(state) {
  const goalCards = state.goals
    .map((g) => {
      const pct = g.target > 0 ? (g.saved / g.target) * 100 : 0;
      const remaining = Math.max(0, g.target - g.saved);
      const months = g.monthly > 0 ? Math.ceil(remaining / g.monthly) : 0;
      return (
        `<div class="card goal-card">` +
        `<h3>${esc(g.name)}</h3>` +
        `<p class="goal-fig">${fmt(g.saved)} of ${fmt(g.target)}</p>` +
        progressBar(pct, "#2e9e4f") +
        `<p class="muted">${fmt(g.monthly)}/mo · ${months} month${months === 1 ? "" : "s"} to go</p>` +
        `<button type="button" class="btn small" data-goal="${esc(g.name)}">+ Add ¥10,000</button>` +
        `</div>`
      );
    })
    .join("");

  const billRows = state.bills
    .slice()
    .sort((a, b) => a.dueDay - b.dueDay)
    .map(
      (b) =>
        `<tr><td>${esc(b.name)}</td><td class="num">${fmt(b.amount)}</td><td>${ordinalDay(b.dueDay)}</td></tr>`
    )
    .join("");
  const billTotal = state.bills.reduce((sum, b) => sum + b.amount, 0);

  return `
<section class="plan">
  <section class="card">
    <h2>Savings goals</h2>
    <div class="grid goals">${goalCards}</div>
  </section>

  <section class="card">
    <h2>Recurring bills</h2>
    <table class="table">
      <thead>
        <tr><th>Bill</th><th>Amount</th><th>Due</th></tr>
      </thead>
      <tbody>${billRows}</tbody>
      <tfoot>
        <tr><td>Total</td><td class="num">${fmt(billTotal)}</td><td></td></tr>
      </tfoot>
    </table>
  </section>
</section>`;
}

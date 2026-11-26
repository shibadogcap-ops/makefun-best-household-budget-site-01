// Kakeibo Ledger — router and interaction wiring.
// Reads location.hash, renders the matching view into #app, marks the active
// nav link, then attaches page-specific handlers. Re-renders on hashchange
// and after every state mutation.

import { CATEGORIES } from "./data.js";
import {
  getState,
  addTransaction,
  deleteTransaction,
  setBudget,
  addToGoal,
  resetData,
} from "./store.js";
import { dashboardView, transactionsView, budgetsView, planView } from "./views.js";

const ROUTES = {
  "": dashboardView,
  "/": dashboardView,
  "/transactions": transactionsView,
  "/budgets": budgetsView,
  "/plan": planView,
};

const CATS_BY_KIND = {
  expense: CATEGORIES.filter((c) => c.kind === "expense"),
  income: CATEGORIES.filter((c) => c.kind === "income"),
};

const app = document.getElementById("app");
const navLinks = [...document.querySelectorAll("header nav a")];

function route() {
  const hash = location.hash.replace(/^#/, "") || "/";
  return ROUTES[hash] ? hash : "/";
}

function render() {
  const hash = route();
  const view = ROUTES[hash];
  app.innerHTML = view(getState());

  for (const a of navLinks) {
    const href = a.getAttribute("href") || "";
    const target = href.replace(/^#/, "") || "/";
    if (target === hash) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }

  wirePage(hash);
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// --- transactions ------------------------------------------------------------

function applyFilter(filter) {
  const container = document.querySelector(".tx-groups");
  if (!container) return;

  // Walk headings and rows in document order; each heading owns the rows
  // that follow it until the next heading.
  let heading = null;
  let visible = 0;
  const flushHeading = () => {
    if (heading) heading.style.display = visible === 0 ? "none" : "";
  };

  container.querySelectorAll(".tx-date, .tx").forEach((el) => {
    if (el.classList.contains("tx-date")) {
      flushHeading();
      heading = el;
      visible = 0;
      return;
    }
    const show = filter === "all" || el.dataset.cat === filter;
    el.style.display = show ? "" : "none";
    if (show) visible++;
  });
  flushHeading();
}

function wireTransactions() {
  // Filter chips — "all" shows everything; otherwise rows are matched on
  // their data-cat attribute (the transaction's category id).
  let activeFilter = "all";
  document.querySelectorAll("[data-filter]").forEach((chip) => {
    chip.addEventListener("click", (e) => {
      e.preventDefault();
      activeFilter = chip.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((c) => {
        c.classList.toggle("active", c === chip);
      });
      applyFilter(activeFilter);
    });
  });

  // Delete buttons — views may not emit these yet; wire any that exist.
  document.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      deleteTransaction(btn.dataset.del);
      render();
    });
  });

  // Add-entry form.
  const form = document.getElementById("tx-form");
  if (!form) return;

  const typeSelect = document.getElementById("tx-type");
  const catSelect = document.getElementById("tx-category");

  const refreshCategories = () => {
    const kind = typeSelect.value === "income" ? "income" : "expense";
    const current = catSelect.value;
    catSelect.innerHTML = CATS_BY_KIND[kind]
      .map((c) => `<option value="${c.id}">${esc(c.label)}</option>`)
      .join("");
    if (CATS_BY_KIND[kind].some((c) => c.id === current)) {
      catSelect.value = current;
    }
  };

  typeSelect.addEventListener("change", refreshCategories);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const amount = Number(data.get("amount"));
    if (!Number.isFinite(amount) || amount <= 0) {
      const input = document.getElementById("tx-amount");
      input.focus();
      return;
    }
    addTransaction({
      date: String(data.get("date") || ""),
      type: String(data.get("type") || "expense"),
      category: String(data.get("category") || ""),
      amount,
      note: String(data.get("note") || ""),
    });
    render();
  });
}

// --- budgets ------------------------------------------------------------------

function wireBudgets() {
  document.querySelectorAll("[data-budget]").forEach((input) => {
    input.addEventListener("change", () => {
      const amount = Number(input.value);
      if (Number.isNaN(amount)) return;
      setBudget(input.dataset.budget, amount);
      render();
    });
  });
}

// --- plan ---------------------------------------------------------------------

function wirePlan() {
  document.querySelectorAll("[data-goal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      addToGoal(btn.dataset.goal, 10000);
      render();
    });
  });
}

// --- shared -------------------------------------------------------------------

function wirePage(hash) {
  const resetBtn = document.getElementById("reset-data");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      resetData();
      render();
    });
  }

  if (hash === "/transactions") wireTransactions();
  else if (hash === "/budgets") wireBudgets();
  else if (hash === "/plan") wirePlan();
}

window.addEventListener("hashchange", render);
render();

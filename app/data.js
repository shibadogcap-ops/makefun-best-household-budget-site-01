// Kakeibo Ledger — seed data
// All figures are in whole yen. Totals are computed by the app from these
// entries; nothing here stores precomputed sums.

// Expense and income categories, each with a chart color.
export const CATEGORIES = [
  // Expense categories
  { id: "housing", label: "Housing", kind: "expense", color: "#4e79a7" },
  { id: "groceries", label: "Groceries", kind: "expense", color: "#59a14f" },
  { id: "dining", label: "Dining out", kind: "expense", color: "#f28e2b" },
  { id: "transport", label: "Transport", kind: "expense", color: "#e15759" },
  { id: "utilities", label: "Utilities", kind: "expense", color: "#76b7b2" },
  { id: "health", label: "Health & care", kind: "expense", color: "#edc948" },
  { id: "leisure", label: "Leisure", kind: "expense", color: "#b07aa1" },
  { id: "subscriptions", label: "Subscriptions", kind: "expense", color: "#ff9da7" },
  { id: "shopping", label: "Shopping", kind: "expense", color: "#9c755f" },
  { id: "other", label: "Other", kind: "expense", color: "#bab0ac" },
  // Income categories
  { id: "salary", label: "Salary", kind: "income", color: "#17becf" },
  { id: "side", label: "Side income", kind: "income", color: "#8c564b" },
];

// Seed ledger: November 2026 for a two-person Tokyo household (Ren + Aoi).
// Expenses run Nov 1–26; income lands on the 15th and 25th.
export const SEED_TRANSACTIONS = [
  // --- November expenses ---
  { id: "t001", date: "2026-11-01", category: "housing", amount: 92000, note: "Rent — Shibuya apartment" },
  { id: "t049", date: "2026-11-01", category: "transport", amount: 9600, note: "Commuter pass — monthly" },

  { id: "t002", date: "2026-11-02", category: "dining", amount: 2400, note: "Ramen night out" },
  { id: "t003", date: "2026-11-02", category: "groceries", amount: 5600, note: "Weekly groceries — supermarket" },
  { id: "t004", date: "2026-11-03", category: "groceries", amount: 3400, note: "Corner store run" },
  { id: "t005", date: "2026-11-03", category: "transport", amount: 1280, note: "Bus fare" },

  { id: "t006", date: "2026-11-04", category: "dining", amount: 1400, note: "Convenience store lunch" },
  { id: "t007", date: "2026-11-05", category: "groceries", amount: 7200, note: "Weekly groceries — supermarket" },
  { id: "t008", date: "2026-11-05", category: "subscriptions", amount: 1080, note: "Music streaming" },
  { id: "t009", date: "2026-11-05", category: "utilities", amount: 2980, note: "Mobile phone — Ren" },
  { id: "t010", date: "2026-11-05", category: "utilities", amount: 2980, note: "Mobile phone — Aoi" },

  { id: "t011", date: "2026-11-06", category: "dining", amount: 3800, note: "Sushi dinner" },
  { id: "t012", date: "2026-11-06", category: "transport", amount: 2340, note: "IC card top-up" },

  { id: "t013", date: "2026-11-07", category: "leisure", amount: 3800, note: "Cinema tickets" },
  { id: "t014", date: "2026-11-08", category: "dining", amount: 5200, note: "Anniversary dinner" },
  { id: "t015", date: "2026-11-08", category: "groceries", amount: 4800, note: "Farmers market + supermarket" },
  { id: "t016", date: "2026-11-08", category: "health", amount: 2340, note: "Clinic visit" },

  { id: "t017", date: "2026-11-09", category: "transport", amount: 3180, note: "Rail fare" },
  { id: "t018", date: "2026-11-09", category: "groceries", amount: 3100, note: "Baker staples" },
  { id: "t019", date: "2026-11-09", category: "subscriptions", amount: 1300, note: "Cloud storage" },

  { id: "t020", date: "2026-11-10", category: "dining", amount: 7400, note: "Birthday izakaya" },

  { id: "t021", date: "2026-11-11", category: "shopping", amount: 12800, note: "Winter clothes" },

  { id: "t022", date: "2026-11-12", category: "utilities", amount: 6840, note: "Electricity — November bill" },
  { id: "t023", date: "2026-11-12", category: "utilities", amount: 4120, note: "Gas — November bill" },
  { id: "t024", date: "2026-11-12", category: "groceries", amount: 6400, note: "Weekly groceries — supermarket" },
  { id: "t025", date: "2026-11-12", category: "dining", amount: 2200, note: "Wok noodles" },

  { id: "t026", date: "2026-11-13", category: "transport", amount: 1800, note: "Taxi home late" },
  { id: "t027", date: "2026-11-13", category: "leisure", amount: 2640, note: "Books and stationery" },

  { id: "t028", date: "2026-11-14", category: "groceries", amount: 3900, note: "Supermarket and butcher" },

  { id: "t029", date: "2026-11-15", category: "dining", amount: 3600, note: "Café brunch" },
  { id: "t030", date: "2026-11-15", category: "groceries", amount: 3200, note: "Corner store run" },

  { id: "t031", date: "2026-11-18", category: "dining", amount: 3400, note: "Nabe hot pot" },
  { id: "t032", date: "2026-11-18", category: "subscriptions", amount: 1490, note: "Video streaming" },

  { id: "t033", date: "2026-11-19", category: "groceries", amount: 5800, note: "Weekly groceries — supermarket" },
  { id: "t034", date: "2026-11-19", category: "health", amount: 1680, note: "Pharmacy" },

  { id: "t035", date: "2026-11-20", category: "dining", amount: 1900, note: "Pizza slice lunch" },
  { id: "t036", date: "2026-11-20", category: "groceries", amount: 4600, note: "Supermarket and deli" },
  { id: "t037", date: "2026-11-20", category: "utilities", amount: 3980, note: "Water — November bill" },
  { id: "t038", date: "2026-11-20", category: "transport", amount: 6400, note: "Train fare to Kanagawa" },

  { id: "t039", date: "2026-11-21", category: "leisure", amount: 9800, note: "Day trip — lake and trail" },

  { id: "t040", date: "2026-11-22", category: "dining", amount: 2500, note: "Ramen night out" },
  { id: "t041", date: "2026-11-22", category: "groceries", amount: 5300, note: "Weekly groceries — supermarket" },
  { id: "t042", date: "2026-11-23", category: "shopping", amount: 4560, note: "Household goods" },
  { id: "t043", date: "2026-11-23", category: "transport", amount: 5600, note: "Bus + rail fares" },

  { id: "t044", date: "2026-11-24", category: "transport", amount: 4200, note: "Rail fare to Osaka" },

  { id: "t045", date: "2026-11-26", category: "groceries", amount: 5082, note: "Weekly groceries — supermarket" },
  { id: "t046", date: "2026-11-26", category: "utilities", amount: 5478, note: "Internet — Hikari" },

  // --- November income ---
  { id: "t047", date: "2026-11-15", category: "side", amount: 64000, note: "Design work — Aoi" },
  { id: "t048", date: "2026-11-25", category: "salary", amount: 348000, note: "Salary — Ren" },
];

// Six-month summary for the trend chart (Jun–Nov 2026).
// November expenses equal the sum of SEED_TRANSACTIONS expense entries.
export const MONTHLY_HISTORY = [
  { month: "2026-06", income: 398000, expenses: 271300 },
  { month: "2026-07", income: 402000, expenses: 289750 },
  { month: "2026-08", income: 415000, expenses: 312400 },
  { month: "2026-09", income: 399000, expenses: 264980 },
  { month: "2026-10", income: 408000, expenses: 279610 },
  { month: "2026-11", income: 412000, expenses: 286450 },
];

// Monthly budget per expense category, in yen.
export const BUDGETS = [
  { category: "housing", amount: 95000 },
  { category: "groceries", amount: 45000 },
  { category: "dining", amount: 25000 },
  { category: "transport", amount: 15000 },
  { category: "utilities", amount: 26000 },
  { category: "health", amount: 12000 },
  { category: "leisure", amount: 20000 },
  { category: "subscriptions", amount: 6000 },
  { category: "shopping", amount: 20000 },
  { category: "other", amount: 8000 },
];

// Savings goals.
export const GOALS = [
  { name: "Emergency fund", target: 600000, saved: 372000, monthly: 30000 },
  { name: "Hokkaido trip — February", target: 180000, saved: 126500, monthly: 20000 },
  { name: "New laptop", target: 240000, saved: 96000, monthly: 15000 },
];

// Recurring monthly bills.
export const BILLS = [
  { name: "Rent", amount: 92000, dueDay: 1 },
  { name: "Electricity — TEPCO", amount: 6840, dueDay: 12 },
  { name: "Gas — Tokyo Gas", amount: 4120, dueDay: 12 },
  { name: "Water", amount: 3980, dueDay: 20 },
  { name: "Internet — Hikari", amount: 5478, dueDay: 27 },
  { name: "Mobile ×2", amount: 5960, dueDay: 27 },
  { name: "Music streaming", amount: 1080, dueDay: 5 },
  { name: "Video streaming", amount: 1490, dueDay: 18 },
  { name: "Cloud storage", amount: 1300, dueDay: 9 },
];

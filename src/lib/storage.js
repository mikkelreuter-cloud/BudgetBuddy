const STORAGE_KEYS = {
  BUDGET_TEMPLATE: 'bb_budget_template',
  FIXED_EXPENSES: 'bb_fixed_expenses',
  EXPENSES: 'bb_expenses',
  MONTHLY_SNAPSHOTS: 'bb_monthly_snapshots',
  GOALS: 'bb_goals',
  INCOME: 'bb_income',
  SETTINGS: 'bb_settings',
  BADGES: 'bb_badges',
  STREAK: 'bb_streak',
  RECURRING_EXPENSES: 'bb_recurring_expenses',
};

function get(key) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function set(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// Budget Template
export function getBudgetTemplate() {
  return get(STORAGE_KEYS.BUDGET_TEMPLATE) || {};
}

export function saveBudgetTemplate(template) {
  return set(STORAGE_KEYS.BUDGET_TEMPLATE, template);
}

// Fixed Expenses
export function getFixedExpenses() {
  return get(STORAGE_KEYS.FIXED_EXPENSES) || [];
}

export function saveFixedExpenses(expenses) {
  return set(STORAGE_KEYS.FIXED_EXPENSES, expenses);
}

// Expenses
export function getExpenses() {
  return get(STORAGE_KEYS.EXPENSES) || [];
}

export function saveExpenses(expenses) {
  return set(STORAGE_KEYS.EXPENSES, expenses);
}

export function addExpense(expense) {
  const expenses = getExpenses();
  expenses.push(expense);
  return set(STORAGE_KEYS.EXPENSES, expenses);
}

export function updateExpense(id, updates) {
  const expenses = getExpenses();
  const idx = expenses.findIndex(e => e.id === id);
  if (idx !== -1) {
    expenses[idx] = { ...expenses[idx], ...updates };
    return set(STORAGE_KEYS.EXPENSES, expenses);
  }
  return false;
}

export function deleteExpense(id) {
  const expenses = getExpenses().filter(e => e.id !== id);
  return set(STORAGE_KEYS.EXPENSES, expenses);
}

// Monthly Snapshots
export function getMonthlySnapshots() {
  return get(STORAGE_KEYS.MONTHLY_SNAPSHOTS) || [];
}

export function saveMonthlySnapshots(snapshots) {
  return set(STORAGE_KEYS.MONTHLY_SNAPSHOTS, snapshots);
}

export function addMonthlySnapshot(snapshot) {
  const snapshots = getMonthlySnapshots();
  const existingIdx = snapshots.findIndex(s => s.month === snapshot.month && s.year === snapshot.year);
  if (existingIdx !== -1) {
    snapshots[existingIdx] = snapshot;
  } else {
    snapshots.push(snapshot);
  }
  return set(STORAGE_KEYS.MONTHLY_SNAPSHOTS, snapshots);
}

// Goals
export function getGoals() {
  return get(STORAGE_KEYS.GOALS) || [];
}

export function saveGoals(goals) {
  return set(STORAGE_KEYS.GOALS, goals);
}

// Income
export function getIncome() {
  return get(STORAGE_KEYS.INCOME) || [];
}

export function saveIncome(income) {
  return set(STORAGE_KEYS.INCOME, income);
}

// Recurring Expenses
export function getRecurringExpenses() {
  return get(STORAGE_KEYS.RECURRING_EXPENSES) || [];
}

export function saveRecurringExpenses(expenses) {
  return set(STORAGE_KEYS.RECURRING_EXPENSES, expenses);
}

// Settings
export function getSettings() {
  return get(STORAGE_KEYS.SETTINGS) || {
    darkMode: false,
    notifications: false,
    currency: 'kr',
  };
}

export function saveSettings(settings) {
  return set(STORAGE_KEYS.SETTINGS, settings);
}

// Badges & Gamification
export function getBadges() {
  return get(STORAGE_KEYS.BADGES) || [];
}

export function saveBadges(badges) {
  return set(STORAGE_KEYS.BADGES, badges);
}

export function getStreak() {
  return get(STORAGE_KEYS.STREAK) || { current: 0, lastDate: null, longest: 0 };
}

export function saveStreak(streak) {
  return set(STORAGE_KEYS.STREAK, streak);
}

// Export all data as JSON
export function exportAllData() {
  const data = {};
  Object.entries(STORAGE_KEYS).forEach(([key, storageKey]) => {
    data[key] = get(storageKey);
  });
  return data;
}

// Import data
export function importAllData(data) {
  Object.entries(STORAGE_KEYS).forEach(([key, storageKey]) => {
    if (data[key] !== undefined) {
      set(storageKey, data[key]);
    }
  });
}

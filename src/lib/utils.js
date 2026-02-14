export function formatCurrency(amount) {
  return new Intl.NumberFormat('da-DK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount) + ' kr';
}

export function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('da-DK', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function formatDateShort(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('da-DK', { day: 'numeric', month: 'short' });
}

export function getCurrentMonth() {
  const now = new Date();
  return { month: now.getMonth(), year: now.getFullYear() };
}

export function getDaysInMonth(month, year) {
  return new Date(year, month + 1, 0).getDate();
}

export function getDaysLeftInMonth() {
  const now = new Date();
  const total = getDaysInMonth(now.getMonth(), now.getFullYear());
  return total - now.getDate();
}

export function getMonthKey(month, year) {
  return `${year}-${String(month + 1).padStart(2, '0')}`;
}

export function parseMonthKey(key) {
  const [year, month] = key.split('-').map(Number);
  return { month: month - 1, year };
}

export function getExpensesForMonth(expenses, month, year) {
  return expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === month && d.getFullYear() === year;
  });
}

export function getExpensesForWeek(expenses) {
  const now = new Date();
  const startOfWeek = new Date(now);
  const day = startOfWeek.getDay();
  const diff = day === 0 ? 6 : day - 1; // Monday as start
  startOfWeek.setDate(startOfWeek.getDate() - diff);
  startOfWeek.setHours(0, 0, 0, 0);

  return expenses.filter(e => new Date(e.date) >= startOfWeek);
}

export function sumByCategory(expenses) {
  const sums = {};
  expenses.forEach(e => {
    sums[e.category] = (sums[e.category] || 0) + Number(e.amount);
  });
  return sums;
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export function getPercentage(spent, budgeted) {
  if (!budgeted || budgeted === 0) return 0;
  return Math.round((spent / budgeted) * 100);
}

export function getStatusColor(percentage) {
  if (percentage <= 60) return '#16a34a';
  if (percentage <= 80) return '#d97706';
  return '#dc2626';
}

export function exportToCSV(expenses, monthName) {
  const headers = ['Dato', 'Beløb', 'Kategori', 'Note'];
  const rows = expenses.map(e => [
    formatDate(e.date),
    e.amount,
    e.categoryName || e.category,
    e.note || '',
  ]);

  const csv = [headers, ...rows].map(r => r.join(';')).join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `budgetbuddy-${monthName}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function getWeekNumber(date) {
  const d = new Date(date);
  const dayOfMonth = d.getDate();
  return Math.ceil(dayOfMonth / 7);
}

// Smart categorization: find most used category for a given note
export function suggestCategory(note, expenses) {
  if (!note || note.length < 2) return null;
  const lower = note.toLowerCase();
  const matches = expenses.filter(e =>
    e.note && e.note.toLowerCase().includes(lower)
  );
  if (matches.length === 0) return null;

  const counts = {};
  matches.forEach(e => {
    counts[e.category] = (counts[e.category] || 0) + 1;
  });

  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

// Get recent unique locations/notes
export function getRecentNotes(expenses, limit = 5) {
  const seen = new Set();
  const recent = [];
  const sorted = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
  for (const e of sorted) {
    if (e.note && !seen.has(e.note.toLowerCase())) {
      seen.add(e.note.toLowerCase());
      recent.push({ note: e.note, category: e.category, amount: e.amount });
      if (recent.length >= limit) break;
    }
  }
  return recent;
}

// Calculate monthly savings needed for a goal
export function calculateMonthlySavings(goal) {
  if (!goal.deadline || !goal.targetAmount) return 0;
  const now = new Date();
  const deadline = new Date(goal.deadline);
  const months = (deadline.getFullYear() - now.getFullYear()) * 12 + (deadline.getMonth() - now.getMonth());
  if (months <= 0) return goal.targetAmount - (goal.currentAmount || 0);
  return Math.ceil((goal.targetAmount - (goal.currentAmount || 0)) / months);
}

// Analyze spending trends
export function analyzeTrends(snapshots, categoryId) {
  if (snapshots.length < 2) return null;
  const sorted = [...snapshots].sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    return a.month - b.month;
  });

  const values = sorted.map(s => (s.spent && s.spent[categoryId]) || 0);
  if (values.length < 2) return null;

  const lastTwo = values.slice(-2);
  const change = lastTwo[1] - lastTwo[0];
  const pctChange = lastTwo[0] > 0 ? Math.round((change / lastTwo[0]) * 100) : 0;

  return { change, pctChange, direction: change > 0 ? 'up' : change < 0 ? 'down' : 'flat' };
}

// Budget suggestions based on last 3 months
export function suggestBudgets(snapshots) {
  const recent = [...snapshots]
    .sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      return b.month - a.month;
    })
    .slice(0, 3);

  if (recent.length === 0) return {};

  const suggestions = {};
  const allCategories = new Set();
  recent.forEach(s => {
    if (s.spent) Object.keys(s.spent).forEach(k => allCategories.add(k));
  });

  allCategories.forEach(cat => {
    const amounts = recent.map(s => (s.spent && s.spent[cat]) || 0).filter(a => a > 0);
    if (amounts.length > 0) {
      const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
      suggestions[cat] = Math.ceil(avg / 100) * 100; // round up to nearest 100
    }
  });

  return suggestions;
}

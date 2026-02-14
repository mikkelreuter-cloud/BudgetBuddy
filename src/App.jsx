import { useState, useEffect, useCallback } from 'react';
import {
  BarChart3, Plus, ClipboardList, History as HistoryIcon, Settings as SettingsIcon, CalendarCheck,
} from 'lucide-react';
import Dashboard from './components/dashboard/Dashboard';
import BudgetTemplate from './components/budget/BudgetTemplate';
import ExpenseForm from './components/expenses/ExpenseForm';
import History from './components/history/History';
import Settings from './components/settings/Settings';
import MonthEndSummary from './components/dashboard/MonthEndSummary';
import NotificationManager from './components/notifications/NotificationManager';
import {
  useBudgetTemplate, useFixedExpenses, useExpenses,
  useRecurringExpenses, useGoals, useIncome, useSnapshots,
  useSettings, useGamification,
} from './hooks/useBudget';
import { getCurrentMonth, getExpensesForMonth } from './lib/utils';

const TABS = [
  { id: 'dashboard', label: 'Oversigt', icon: BarChart3 },
  { id: 'add', label: 'Tilføj', icon: Plus },
  { id: 'template', label: 'Skabelon', icon: ClipboardList },
  { id: 'history', label: 'Historik', icon: HistoryIcon },
  { id: 'settings', label: 'Mere', icon: SettingsIcon },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showMonthEnd, setShowMonthEnd] = useState(false);

  const { template, updateTemplate } = useBudgetTemplate();
  const { fixedExpenses, addFixed, removeFixed, updateFixed } = useFixedExpenses();
  const { expenses, addExpense, removeExpense, updateExpense } = useExpenses();
  const { recurring, addRecurring, removeRecurring, updateRecurring } = useRecurringExpenses();
  const { goals, addGoal, removeGoal, updateGoal } = useGoals();
  const { income, addIncome, removeIncome } = useIncome();
  const { snapshots, addSnapshot } = useSnapshots();
  const { settings, updateSettings } = useSettings();
  const { badges, streak, awardBadge, updateStreak } = useGamification();

  // Dark mode initialization
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
  }, [settings.darkMode]);

  // Register service worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  // Check for month-end
  useEffect(() => {
    const { month, year } = getCurrentMonth();
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    const prevMonthExpenses = getExpensesForMonth(expenses, prevMonth, prevYear);
    const hasSnapshot = snapshots.some(s => s.month === prevMonth && s.year === prevYear);

    if (prevMonthExpenses.length > 0 && !hasSnapshot) {
      setShowMonthEnd(true);
    }
  }, [expenses, snapshots]);

  // Gamification: update streak and check badges on expense add
  const handleAddExpense = useCallback((expense) => {
    addExpense(expense);
    updateStreak();
    if (expenses.length === 0) awardBadge('first_expense');
  }, [addExpense, updateStreak, awardBadge, expenses.length]);

  // Check streak badges
  useEffect(() => {
    if (streak.current >= 7) awardBadge('streak_7');
    if (streak.current >= 21) awardBadge('streak_21');
    if (streak.current >= 30) awardBadge('streak_30');
  }, [streak.current, awardBadge]);

  // Check income badge
  useEffect(() => {
    if (income.length > 0) awardBadge('income_logged');
  }, [income.length, awardBadge]);

  // Month-end confirmation
  const handleMonthEndConfirm = useCallback((snapshot) => {
    addSnapshot(snapshot);
    setShowMonthEnd(false);
    if (snapshots.length === 0) awardBadge('first_month');
    if (snapshot.totalSpent <= snapshot.totalBudgeted) {
      awardBadge('under_budget_1');
      const recentUnder = snapshots.filter(s => s.totalSpent <= s.totalBudgeted).length;
      if (recentUnder >= 2) awardBadge('under_budget_3');
    }
  }, [addSnapshot, snapshots, awardBadge]);

  const handleAddIncome = useCallback((entry) => {
    addIncome(entry);
    awardBadge('income_logged');
  }, [addIncome, awardBadge]);

  const renderContent = () => {
    if (showMonthEnd) {
      return (
        <MonthEndSummary
          expenses={expenses}
          template={template}
          onClose={() => setShowMonthEnd(false)}
          onConfirm={handleMonthEndConfirm}
        />
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard expenses={expenses} template={template} income={income} streak={streak} />;
      case 'add':
        return <ExpenseForm onAdd={handleAddExpense} expenses={expenses} onNavigate={setActiveTab} />;
      case 'template':
        return (
          <BudgetTemplate
            template={template} updateTemplate={updateTemplate}
            fixedExpenses={fixedExpenses} addFixed={addFixed}
            removeFixed={removeFixed} updateFixed={updateFixed}
          />
        );
      case 'history':
        return <History snapshots={snapshots} expenses={expenses} />;
      case 'settings':
        return (
          <Settings
            settings={settings} updateSettings={updateSettings}
            goals={goals} addGoal={addGoal} removeGoal={removeGoal} updateGoal={updateGoal}
            income={income} addIncome={handleAddIncome} removeIncome={removeIncome}
            snapshots={snapshots} template={template} updateTemplate={updateTemplate}
            fixedExpenses={fixedExpenses}
            recurring={recurring} addRecurring={addRecurring}
            removeRecurring={removeRecurring} updateRecurring={updateRecurring}
            expenses={expenses} addExpense={handleAddExpense}
            badges={badges} streak={streak} awardBadge={awardBadge}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: 'var(--color-bg)' }}>
      {/* Header */}
      <header className="flex-shrink-0 px-4 pt-3 pb-2 flex items-center justify-between" style={{ backgroundColor: 'var(--color-card)', borderBottom: '1px solid var(--color-border)' }}>
        <h1 className="text-lg font-bold" style={{ color: 'var(--color-primary)' }}>BudgetBuddy</h1>
        {showMonthEnd && (
          <button
            onClick={() => setShowMonthEnd(true)}
            className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium"
            style={{ backgroundColor: '#d9770620', color: '#d97706' }}
          >
            <CalendarCheck size={14} /> Afslut måned
          </button>
        )}
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto scroll-area px-4 py-4">
        {renderContent()}
      </main>

      {/* Bottom navigation */}
      <nav className="flex-shrink-0 flex items-center justify-around py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]" style={{ backgroundColor: 'var(--color-card)', borderTop: '1px solid var(--color-border)' }}>
        {TABS.map(tab => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setShowMonthEnd(false); }}
              className="flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl tap-target transition-all"
              style={{ color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)' }}
            >
              <Icon size={22} strokeWidth={isActive ? 2.5 : 1.5} />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Notifications */}
      <NotificationManager enabled={settings.notifications} expenses={expenses} template={template} />
    </div>
  );
}

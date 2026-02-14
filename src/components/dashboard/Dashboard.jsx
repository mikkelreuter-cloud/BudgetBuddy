import { useMemo } from 'react';
import { BarChart3, TrendingDown, TrendingUp, Calendar, Wallet } from 'lucide-react';
import Card from '../ui/Card';
import ProgressBar from '../ui/ProgressBar';
import CategoryBadge from '../ui/CategoryBadge';
import EmptyState from '../ui/EmptyState';
import { CATEGORIES } from '../../lib/constants';
import {
  formatCurrency,
  getCurrentMonth,
  getExpensesForMonth,
  getExpensesForWeek,
  sumByCategory,
  getDaysLeftInMonth,
  getDaysInMonth,
  getPercentage,
} from '../../lib/utils';

export default function Dashboard({ expenses, template, income, streak }) {
  const { month, year } = getCurrentMonth();

  const monthExpenses = useMemo(
    () => getExpensesForMonth(expenses, month, year),
    [expenses, month, year]
  );

  const weekExpenses = useMemo(() => getExpensesForWeek(expenses), [expenses]);

  const spentByCategory = useMemo(() => sumByCategory(monthExpenses), [monthExpenses]);
  const weeklySpent = useMemo(() => sumByCategory(weekExpenses), [weekExpenses]);

  const totalBudgeted = CATEGORIES.reduce((sum, c) => sum + (template[c.id] || 0), 0);
  const totalSpent = Object.values(spentByCategory).reduce((a, b) => a + b, 0);
  const daysLeft = getDaysLeftInMonth();
  const totalDays = getDaysInMonth(month, year);
  const dailyLeft = daysLeft > 0 ? (totalBudgeted - totalSpent) / daysLeft : 0;

  const monthIncome = useMemo(() => {
    return income
      .filter(i => {
        const d = new Date(i.date);
        return d.getMonth() === month && d.getFullYear() === year;
      })
      .reduce((sum, i) => sum + Number(i.amount), 0);
  }, [income, month, year]);

  const netSavings = monthIncome - totalSpent;

  if (!totalBudgeted) {
    return (
      <EmptyState
        icon={BarChart3}
        title="Velkommen til BudgetBuddy!"
        description="Start med at oprette dit budget i Skabelon-fanen for at se din oversigt her."
      />
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <div className="flex items-center gap-2 mb-1">
            <Wallet size={16} style={{ color: 'var(--color-primary)' }} />
            <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Brugt</span>
          </div>
          <p className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>{formatCurrency(totalSpent)}</p>
          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>af {formatCurrency(totalBudgeted)}</p>
        </Card>
        <Card>
          <div className="flex items-center gap-2 mb-1">
            <Calendar size={16} style={{ color: 'var(--color-warning)' }} />
            <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Tilbage</span>
          </div>
          <p className="text-lg font-bold" style={{ color: dailyLeft >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
            {formatCurrency(Math.max(0, totalBudgeted - totalSpent))}
          </p>
          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{daysLeft} dage ({formatCurrency(Math.max(0, dailyLeft))}/dag)</p>
        </Card>
      </div>

      {/* Cash flow */}
      {monthIncome > 0 && (
        <Card>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {netSavings >= 0 ? <TrendingUp size={16} color="#16a34a" /> : <TrendingDown size={16} color="#dc2626" />}
              <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Cash flow</span>
            </div>
            <span className="text-sm font-bold" style={{ color: netSavings >= 0 ? '#16a34a' : '#dc2626' }}>
              {netSavings >= 0 ? '+' : ''}{formatCurrency(netSavings)}
            </span>
          </div>
          <div className="flex justify-between mt-2 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            <span>Indkomst: {formatCurrency(monthIncome)}</span>
            <span>Udgifter: {formatCurrency(totalSpent)}</span>
          </div>
        </Card>
      )}

      {/* Streak */}
      {streak && streak.current > 0 && (
        <Card className="flex items-center gap-3">
          <span className="text-2xl">🔥</span>
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{streak.current} dages streak!</p>
            <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>Længste: {streak.longest} dage</p>
          </div>
        </Card>
      )}

      {/* Overall progress */}
      <Card>
        <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>Samlet forbrug</h3>
        <ProgressBar spent={totalSpent} budgeted={totalBudgeted} />
        <p className="text-xs mt-2" style={{ color: 'var(--color-text-secondary)' }}>
          Dag {totalDays - daysLeft} af {totalDays} i denne måned
        </p>
      </Card>

      {/* Per category */}
      <Card>
        <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>Per kategori</h3>
        <div className="space-y-4">
          {CATEGORIES.map(cat => {
            const budgeted = template[cat.id] || 0;
            const spent = spentByCategory[cat.id] || 0;
            if (!budgeted && !spent) return null;
            return (
              <div key={cat.id} className="flex items-start gap-3">
                <CategoryBadge categoryId={cat.id} />
                <div className="flex-1 min-w-0">
                  <ProgressBar spent={spent} budgeted={budgeted} label={cat.name} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Weekly breakdown */}
      <Card>
        <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>Denne uge</h3>
        {Object.keys(weeklySpent).length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Ingen udgifter denne uge endnu.</p>
        ) : (
          <div className="space-y-2">
            {CATEGORIES.map(cat => {
              const weekSpent = weeklySpent[cat.id];
              if (!weekSpent) return null;
              const budgeted = template[cat.id] || 0;
              const weeklyBudget = budgeted > 0 ? Math.round(budgeted / 4.33) : 0;
              const remaining = weeklyBudget - weekSpent;
              return (
                <div key={cat.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CategoryBadge categoryId={cat.id} size="sm" />
                    <span className="text-sm" style={{ color: 'var(--color-text)' }}>{cat.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{formatCurrency(weekSpent)}</span>
                    {weeklyBudget > 0 && (
                      <p className="text-xs" style={{ color: remaining >= 0 ? '#16a34a' : '#dc2626' }}>
                        {remaining >= 0 ? `${formatCurrency(remaining)} tilbage` : `${formatCurrency(Math.abs(remaining))} over`}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

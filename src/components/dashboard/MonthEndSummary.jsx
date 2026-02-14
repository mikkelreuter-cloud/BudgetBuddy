import { useMemo } from 'react';
import { CalendarCheck, ArrowRight } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import CategoryBadge from '../ui/CategoryBadge';
import { CATEGORIES, MONTHS_DA } from '../../lib/constants';
import { formatCurrency, getCurrentMonth, getExpensesForMonth, sumByCategory } from '../../lib/utils';

export default function MonthEndSummary({ expenses, template, onClose, onConfirm }) {
  const { month, year } = getCurrentMonth();
  // Show summary for previous month
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;

  const monthExpenses = useMemo(
    () => getExpensesForMonth(expenses, prevMonth, prevYear),
    [expenses, prevMonth, prevYear]
  );

  const spent = useMemo(() => sumByCategory(monthExpenses), [monthExpenses]);
  const totalBudgeted = CATEGORIES.reduce((s, c) => s + (template[c.id] || 0), 0);
  const totalSpent = Object.values(spent).reduce((a, b) => a + b, 0);
  const diff = totalBudgeted - totalSpent;

  const handleConfirm = () => {
    onConfirm({
      month: prevMonth,
      year: prevYear,
      budgeted: { ...template },
      spent: { ...spent },
      totalBudgeted,
      totalSpent,
    });
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <CalendarCheck size={20} style={{ color: 'var(--color-primary)' }} />
          <h2 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>
            {MONTHS_DA[prevMonth]} {prevYear} - Opsummering
          </h2>
        </div>

        {/* Total summary */}
        <div className="p-4 rounded-xl mb-4" style={{ backgroundColor: 'var(--color-bg)' }}>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Budgetteret</p>
              <p className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>{formatCurrency(totalBudgeted)}</p>
            </div>
            <ArrowRight size={20} style={{ color: 'var(--color-text-secondary)' }} />
            <div>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Faktisk</p>
              <p className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>{formatCurrency(totalSpent)}</p>
            </div>
            <div>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Afvigelse</p>
              <p className="text-lg font-bold" style={{ color: diff >= 0 ? '#16a34a' : '#dc2626' }}>
                {diff >= 0 ? '+' : ''}{formatCurrency(diff)}
              </p>
            </div>
          </div>
        </div>

        {/* Per category */}
        <div className="space-y-3">
          {CATEGORIES.map(cat => {
            const budgeted = template[cat.id] || 0;
            const catSpent = spent[cat.id] || 0;
            if (!budgeted && !catSpent) return null;
            const catDiff = budgeted - catSpent;
            return (
              <div key={cat.id} className="flex items-center gap-3">
                <CategoryBadge categoryId={cat.id} size="sm" />
                <div className="flex-1">
                  <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{cat.name}</p>
                  <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    {formatCurrency(catSpent)} af {formatCurrency(budgeted)}
                  </p>
                </div>
                <span className="text-sm font-bold" style={{ color: catDiff >= 0 ? '#16a34a' : '#dc2626' }}>
                  {catDiff >= 0 ? '+' : ''}{formatCurrency(catDiff)}
                </span>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onClose}>Luk</Button>
        <Button className="flex-1" onClick={handleConfirm}>Gem & start ny måned</Button>
      </div>
    </div>
  );
}

import { useState, useMemo } from 'react';
import { Calendar, TrendingUp, TrendingDown, Minus, Download, ChevronDown, ChevronUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import Card from '../ui/Card';
import Button from '../ui/Button';
import ProgressBar from '../ui/ProgressBar';
import CategoryBadge from '../ui/CategoryBadge';
import EmptyState from '../ui/EmptyState';
import { CATEGORIES, MONTHS_DA } from '../../lib/constants';
import { formatCurrency, analyzeTrends, exportToCSV, getExpensesForMonth } from '../../lib/utils';

export default function History({ snapshots, expenses }) {
  const [expandedMonth, setExpandedMonth] = useState(null);
  const [showTrends, setShowTrends] = useState(false);

  const sorted = useMemo(
    () => [...snapshots].sort((a, b) => b.year !== a.year ? b.year - a.year : b.month - a.month),
    [snapshots]
  );

  const trendData = useMemo(() => {
    if (snapshots.length < 2) return [];
    const sorted2 = [...snapshots].sort((a, b) => a.year !== b.year ? a.year - b.year : a.month - b.month);
    return sorted2.map(s => {
      const point = { name: `${MONTHS_DA[s.month].substring(0, 3)} ${s.year}` };
      CATEGORIES.forEach(c => { point[c.name] = (s.spent && s.spent[c.id]) || 0; });
      point['Total'] = Object.values(s.spent || {}).reduce((a, b) => a + b, 0);
      return point;
    });
  }, [snapshots]);

  if (sorted.length === 0) {
    return (
      <EmptyState
        icon={Calendar}
        title="Ingen historik endnu"
        description="Afslut din første måned for at se historik her."
      />
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Trend toggle */}
      {snapshots.length >= 2 && (
        <Button variant="secondary" className="w-full" onClick={() => setShowTrends(!showTrends)}>
          {showTrends ? 'Skjul trend-grafer' : 'Vis trend-grafer'}
        </Button>
      )}

      {/* Trend charts */}
      {showTrends && trendData.length >= 2 && (
        <Card>
          <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>Udvikling over tid</h3>
          <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: 12, fontSize: 12 }}
                  formatter={(value) => formatCurrency(value)}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {CATEGORIES.map(c => (
                  <Line key={c.id} type="monotone" dataKey={c.name} stroke={c.color} strokeWidth={2} dot={{ r: 3 }} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Trend indicators */}
          <div className="mt-4 space-y-2">
            {CATEGORIES.map(cat => {
              const trend = analyzeTrends(snapshots, cat.id);
              if (!trend || trend.direction === 'flat') return null;
              return (
                <div key={cat.id} className="flex items-center gap-2 text-xs">
                  {trend.direction === 'up' ? (
                    <TrendingUp size={14} color="#dc2626" />
                  ) : (
                    <TrendingDown size={14} color="#16a34a" />
                  )}
                  <span style={{ color: 'var(--color-text)' }}>
                    {cat.name}: {trend.direction === 'up' ? '+' : ''}{trend.pctChange}% siden sidste måned
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Monthly list */}
      {sorted.map(snap => {
        const isExpanded = expandedMonth === `${snap.year}-${snap.month}`;
        const totalBudgeted = snap.budgeted ? Object.values(snap.budgeted).reduce((a, b) => a + b, 0) : 0;
        const totalSpent = snap.spent ? Object.values(snap.spent).reduce((a, b) => a + b, 0) : 0;
        const diff = totalBudgeted - totalSpent;
        const monthExpenses = getExpensesForMonth(expenses, snap.month, snap.year);

        return (
          <Card key={`${snap.year}-${snap.month}`}>
            <button
              className="w-full flex items-center justify-between"
              onClick={() => setExpandedMonth(isExpanded ? null : `${snap.year}-${snap.month}`)}
            >
              <div>
                <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                  {MONTHS_DA[snap.month]} {snap.year}
                </h3>
                <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  Budget: {formatCurrency(totalBudgeted)} | Brugt: {formatCurrency(totalSpent)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold" style={{ color: diff >= 0 ? '#16a34a' : '#dc2626' }}>
                  {diff >= 0 ? '+' : ''}{formatCurrency(diff)}
                </span>
                {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </div>
            </button>

            {isExpanded && (
              <div className="mt-4 space-y-3 animate-fade-in">
                {CATEGORIES.map(cat => {
                  const budgeted = (snap.budgeted && snap.budgeted[cat.id]) || 0;
                  const spent = (snap.spent && snap.spent[cat.id]) || 0;
                  if (!budgeted && !spent) return null;
                  const catDiff = budgeted - spent;
                  return (
                    <div key={cat.id}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <CategoryBadge categoryId={cat.id} size="sm" />
                          <span className="text-sm" style={{ color: 'var(--color-text)' }}>{cat.name}</span>
                        </div>
                        <span className="text-xs font-medium" style={{ color: catDiff >= 0 ? '#16a34a' : '#dc2626' }}>
                          {catDiff >= 0 ? '+' : ''}{formatCurrency(catDiff)}
                        </span>
                      </div>
                      <ProgressBar spent={spent} budgeted={budgeted} />
                    </div>
                  );
                })}

                {monthExpenses.length > 0 && (
                  <Button
                    variant="secondary"
                    className="w-full text-xs"
                    onClick={() => exportToCSV(monthExpenses, `${MONTHS_DA[snap.month]}-${snap.year}`)}
                  >
                    <Download size={14} className="mr-1" /> Eksporter CSV
                  </Button>
                )}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}

import { useState, useMemo } from 'react';
import { TrendingUp, Plus, Minus, RefreshCw } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { CATEGORIES } from '../../lib/constants';
import { formatCurrency, getCurrentMonth, getExpensesForMonth, sumByCategory } from '../../lib/utils';

export default function WhatIfScenarios({ template, fixedExpenses, income, expenses }) {
  const [adjustments, setAdjustments] = useState({});
  const [customItems, setCustomItems] = useState([]);
  const [newItem, setNewItem] = useState({ name: '', amount: '', type: 'remove' });

  const { month, year } = getCurrentMonth();

  const monthlyIncome = useMemo(() => {
    return income
      .filter(i => { const d = new Date(i.date); return d.getMonth() === month && d.getFullYear() === year; })
      .reduce((s, i) => s + Number(i.amount), 0);
  }, [income, month, year]);

  const currentSpent = useMemo(() => {
    const monthExp = getExpensesForMonth(expenses, month, year);
    return Object.values(sumByCategory(monthExp)).reduce((a, b) => a + b, 0);
  }, [expenses, month, year]);

  const totalBudget = CATEGORIES.reduce((s, c) => s + (template[c.id] || 0), 0);

  const totalAdjustment = Object.values(adjustments).reduce((s, v) => s + Number(v || 0), 0) +
    customItems.reduce((s, i) => s + (i.type === 'remove' ? -Number(i.amount) : Number(i.amount)), 0);

  const newBudget = totalBudget + totalAdjustment;
  const newNetSavings = monthlyIncome - newBudget;
  const currentNetSavings = monthlyIncome - totalBudget;
  const savingsDiff = newNetSavings - currentNetSavings;
  const yearlyImpact = totalAdjustment * 12;

  const addCustomItem = () => {
    if (!newItem.name || !newItem.amount) return;
    setCustomItems([...customItems, { ...newItem, id: Date.now() }]);
    setNewItem({ name: '', amount: '', type: 'remove' });
  };

  const reset = () => {
    setAdjustments({});
    setCustomItems([]);
  };

  return (
    <div className="space-y-3 animate-fade-in">
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Hvad hvis?</h3>
          <button onClick={reset} className="p-1" style={{ color: 'var(--color-text-secondary)' }}><RefreshCw size={16} /></button>
        </div>

        <p className="text-xs mb-4" style={{ color: 'var(--color-text-secondary)' }}>
          Juster kategori-budgetter og se effekten på din samlede økonomi.
        </p>

        {/* Category adjustments */}
        <div className="space-y-3">
          {CATEGORIES.map(cat => {
            const current = template[cat.id] || 0;
            if (!current) return null;
            return (
              <div key={cat.id} className="flex items-center gap-2">
                <span className="flex-1 text-sm" style={{ color: 'var(--color-text)' }}>{cat.name}</span>
                <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{formatCurrency(current)}</span>
                <input
                  type="number"
                  placeholder="+/- kr"
                  value={adjustments[cat.id] || ''}
                  onChange={e => setAdjustments({ ...adjustments, [cat.id]: e.target.value })}
                  className="w-24 px-2 py-1 text-sm rounded-lg text-right outline-none"
                  style={{ backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                />
              </div>
            );
          })}
        </div>
      </Card>

      {/* Custom items */}
      <Card>
        <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>Tilføj/fjern udgift</h3>
        <div className="flex gap-2 mb-3">
          <Input placeholder="fx Netflix" value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} className="flex-1" />
          <Input type="number" placeholder="kr" value={newItem.amount} onChange={e => setNewItem({ ...newItem, amount: e.target.value })} className="w-24" />
          <select
            value={newItem.type}
            onChange={e => setNewItem({ ...newItem, type: e.target.value })}
            className="px-2 py-1 text-sm rounded-lg"
            style={{ backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
          >
            <option value="remove">Fjern</option>
            <option value="add">Tilføj</option>
          </select>
        </div>
        <Button variant="secondary" className="w-full text-xs" onClick={addCustomItem} disabled={!newItem.name || !newItem.amount}>
          Tilføj til scenarie
        </Button>

        {customItems.length > 0 && (
          <div className="mt-3 space-y-2">
            {customItems.map(item => (
              <div key={item.id} className="flex items-center justify-between py-1 text-sm">
                <span style={{ color: 'var(--color-text)' }}>{item.type === 'remove' ? 'Dropper' : 'Tilføjer'} {item.name}</span>
                <span style={{ color: item.type === 'remove' ? '#16a34a' : '#dc2626' }}>
                  {item.type === 'remove' ? '-' : '+'}{formatCurrency(Number(item.amount))}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Impact summary */}
      {totalAdjustment !== 0 && (
        <Card>
          <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>Effekt</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span style={{ color: 'var(--color-text-secondary)' }}>Nuværende budget</span>
              <span style={{ color: 'var(--color-text)' }}>{formatCurrency(totalBudget)}/md</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--color-text-secondary)' }}>Nyt budget</span>
              <span className="font-semibold" style={{ color: 'var(--color-text)' }}>{formatCurrency(newBudget)}/md</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--color-text-secondary)' }}>Ændring per måned</span>
              <span className="font-semibold" style={{ color: totalAdjustment < 0 ? '#16a34a' : '#dc2626' }}>
                {totalAdjustment > 0 ? '+' : ''}{formatCurrency(totalAdjustment)}
              </span>
            </div>
            <div className="flex justify-between pt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
              <span className="font-medium" style={{ color: 'var(--color-text)' }}>Årlig effekt</span>
              <span className="font-bold" style={{ color: yearlyImpact < 0 ? '#16a34a' : '#dc2626' }}>
                {yearlyImpact > 0 ? '+' : ''}{formatCurrency(yearlyImpact)}
              </span>
            </div>
            {monthlyIncome > 0 && (
              <div className="flex justify-between">
                <span style={{ color: 'var(--color-text-secondary)' }}>Ny opsparingsrate</span>
                <span className="font-semibold" style={{ color: newNetSavings >= 0 ? '#16a34a' : '#dc2626' }}>
                  {Math.round((newNetSavings / monthlyIncome) * 100)}%
                </span>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}

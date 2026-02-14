import { useState, useMemo } from 'react';
import { Banknote, Plus, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import { formatCurrency, formatDate, getCurrentMonth, getExpensesForMonth } from '../../lib/utils';

export default function IncomeSection({ income, addIncome, removeIncome, expenses }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ description: '', amount: '', date: new Date().toISOString().split('T')[0], type: 'Løn' });

  const { month, year } = getCurrentMonth();

  const monthlyIncome = useMemo(() => {
    return income
      .filter(i => { const d = new Date(i.date); return d.getMonth() === month && d.getFullYear() === year; })
      .reduce((sum, i) => sum + Number(i.amount), 0);
  }, [income, month, year]);

  const monthlyExpenses = useMemo(() => {
    return getExpensesForMonth(expenses, month, year)
      .reduce((sum, e) => sum + Number(e.amount), 0);
  }, [expenses, month, year]);

  const netSavings = monthlyIncome - monthlyExpenses;
  const savingsRate = monthlyIncome > 0 ? Math.round((netSavings / monthlyIncome) * 100) : 0;

  // Cumulative savings
  const cumulativeSavings = useMemo(() => {
    const totalIncome = income.reduce((s, i) => s + Number(i.amount), 0);
    const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);
    return totalIncome - totalExpenses;
  }, [income, expenses]);

  const handleAdd = () => {
    if (!form.amount) return;
    addIncome({
      description: form.description || form.type,
      amount: Number(form.amount),
      date: form.date,
      type: form.type,
    });
    setForm({ description: '', amount: '', date: new Date().toISOString().split('T')[0], type: 'Løn' });
    setShowAdd(false);
  };

  return (
    <div className="space-y-3 animate-fade-in">
      {/* Summary */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <p className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Netto denne md</p>
          <p className="text-lg font-bold" style={{ color: netSavings >= 0 ? '#16a34a' : '#dc2626' }}>
            {netSavings >= 0 ? '+' : ''}{formatCurrency(netSavings)}
          </p>
          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            Opsparingsrate: {savingsRate}%
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Kumulativ</p>
          <p className="text-lg font-bold" style={{ color: cumulativeSavings >= 0 ? '#16a34a' : '#dc2626' }}>
            {cumulativeSavings >= 0 ? '+' : ''}{formatCurrency(cumulativeSavings)}
          </p>
          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>Samlet opsparing</p>
        </Card>
      </div>

      {/* Income list */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Indkomst</h3>
          <Button variant="ghost" className="text-xs !py-1 !px-2" onClick={() => setShowAdd(true)}>
            <Plus size={14} className="mr-1" /> Tilføj
          </Button>
        </div>

        {income.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Ingen indkomst logget endnu.</p>
        ) : (
          <div className="space-y-2">
            {[...income].sort((a, b) => new Date(b.date) - new Date(a.date)).map(item => (
              <div key={item.id} className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--color-border)' }}>
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{item.description}</p>
                  <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{formatDate(item.date)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold" style={{ color: '#16a34a' }}>+{formatCurrency(item.amount)}</span>
                  <button onClick={() => removeIncome(item.id)} className="p-1 text-red-500"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Tilføj indkomst">
        <div className="space-y-3">
          <Input label="Beskrivelse" placeholder="fx Løn, freelance" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <Input label="Beløb (kr)" type="number" placeholder="0" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
          <Input label="Dato" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          <Button onClick={handleAdd} className="w-full" disabled={!form.amount}>Tilføj</Button>
        </div>
      </Modal>
    </div>
  );
}

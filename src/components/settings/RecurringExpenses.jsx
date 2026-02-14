import { useState } from 'react';
import { RefreshCw, Plus, Trash2, Check, Play } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Modal from '../ui/Modal';
import CategoryBadge from '../ui/CategoryBadge';
import { CATEGORIES } from '../../lib/constants';
import { formatCurrency } from '../../lib/utils';

export default function RecurringExpenses({ recurring, addRecurring, removeRecurring, updateRecurring, addExpense }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', amount: '', category: 'faste', recurrence: 'monthly' });

  const handleAdd = () => {
    if (!form.name || !form.amount) return;
    addRecurring({
      name: form.name,
      amount: Number(form.amount),
      category: form.category,
      recurrence: form.recurrence,
      lastLogged: null,
    });
    setForm({ name: '', amount: '', category: 'faste', recurrence: 'monthly' });
    setShowAdd(false);
  };

  const logRecurring = (item) => {
    addExpense({
      amount: item.amount,
      category: item.category,
      note: item.name,
      date: new Date().toISOString().split('T')[0],
    });
    updateRecurring(item.id, { lastLogged: new Date().toISOString().split('T')[0] });
  };

  const totalMonthly = recurring.reduce((s, r) => s + (r.recurrence === 'yearly' ? r.amount / 12 : r.amount), 0);

  return (
    <div className="space-y-3 animate-fade-in">
      <Card>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <RefreshCw size={16} style={{ color: 'var(--color-primary)' }} />
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Gentagne udgifter</h3>
          </div>
          <Button variant="ghost" className="text-xs !py-1 !px-2" onClick={() => setShowAdd(true)}>
            <Plus size={14} className="mr-1" /> Tilføj
          </Button>
        </div>

        {recurring.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Tilføj gentagne udgifter som abonnementer, som automatisk kan logges.
          </p>
        ) : (
          <>
            <div className="space-y-2">
              {recurring.map(item => {
                const today = new Date().toISOString().split('T')[0];
                const loggedToday = item.lastLogged === today;
                return (
                  <div key={item.id} className="flex items-center gap-3 py-2" style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <CategoryBadge categoryId={item.category} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: 'var(--color-text)' }}>{item.name}</p>
                      <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                        {item.recurrence === 'yearly' ? 'Årlig' : 'Månedlig'} · {formatCurrency(item.amount)}
                      </p>
                    </div>
                    <button
                      onClick={() => !loggedToday && logRecurring(item)}
                      className="p-2 rounded-lg"
                      style={{
                        backgroundColor: loggedToday ? '#16a34a20' : 'var(--color-bg)',
                        color: loggedToday ? '#16a34a' : 'var(--color-primary)',
                      }}
                      disabled={loggedToday}
                    >
                      {loggedToday ? <Check size={14} /> : <Play size={14} />}
                    </button>
                    <button onClick={() => removeRecurring(item.id)} className="p-1 text-red-500">
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
            <p className="text-xs mt-3 text-right" style={{ color: 'var(--color-text-secondary)' }}>
              Total: {formatCurrency(totalMonthly)}/md
            </p>
          </>
        )}
      </Card>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Tilføj gentagen udgift">
        <div className="space-y-3">
          <Input label="Navn" placeholder="fx Netflix, Spotify" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <Input label="Beløb (kr)" type="number" placeholder="0" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
          <Select
            label="Kategori"
            value={form.category}
            onChange={e => setForm({ ...form, category: e.target.value })}
            options={CATEGORIES.map(c => ({ value: c.id, label: c.name }))}
          />
          <Select
            label="Gentagelse"
            value={form.recurrence}
            onChange={e => setForm({ ...form, recurrence: e.target.value })}
            options={[{ value: 'monthly', label: 'Månedlig' }, { value: 'yearly', label: 'Årlig' }]}
          />
          <Button onClick={handleAdd} className="w-full" disabled={!form.name || !form.amount}>Tilføj</Button>
        </div>
      </Modal>
    </div>
  );
}

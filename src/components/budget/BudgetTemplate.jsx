import { useState } from 'react';
import { Plus, Trash2, Edit3, Check, X } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Modal from '../ui/Modal';
import CategoryBadge from '../ui/CategoryBadge';
import { CATEGORIES } from '../../lib/constants';
import { formatCurrency } from '../../lib/utils';

export default function BudgetTemplate({ template, updateTemplate, fixedExpenses, addFixed, removeFixed, updateFixed }) {
  const [showAddFixed, setShowAddFixed] = useState(false);
  const [editingFixed, setEditingFixed] = useState(null);
  const [fixedForm, setFixedForm] = useState({ name: '', amount: '', category: 'bolig', recurrence: 'monthly' });
  const [editingBudget, setEditingBudget] = useState(null);
  const [budgetValue, setBudgetValue] = useState('');

  const totalBudget = CATEGORIES.reduce((sum, c) => sum + (template[c.id] || 0), 0);

  const handleSaveFixed = () => {
    if (!fixedForm.name || !fixedForm.amount) return;
    if (editingFixed) {
      updateFixed(editingFixed, { name: fixedForm.name, amount: Number(fixedForm.amount), category: fixedForm.category, recurrence: fixedForm.recurrence });
      setEditingFixed(null);
    } else {
      addFixed({ name: fixedForm.name, amount: Number(fixedForm.amount), category: fixedForm.category, recurrence: fixedForm.recurrence });
    }
    setFixedForm({ name: '', amount: '', category: 'bolig', recurrence: 'monthly' });
    setShowAddFixed(false);
  };

  const startEditFixed = (exp) => {
    setFixedForm({ name: exp.name, amount: exp.amount.toString(), category: exp.category, recurrence: exp.recurrence || 'monthly' });
    setEditingFixed(exp.id);
    setShowAddFixed(true);
  };

  const startEditBudget = (catId) => {
    setEditingBudget(catId);
    setBudgetValue((template[catId] || '').toString());
  };

  const saveBudget = (catId) => {
    updateTemplate(catId, budgetValue || 0);
    setEditingBudget(null);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Total */}
      <Card>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Samlet månedligt budget</h3>
          <span className="text-lg font-bold" style={{ color: 'var(--color-primary)' }}>{formatCurrency(totalBudget)}</span>
        </div>
      </Card>

      {/* Categories */}
      <Card>
        <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>Budget per kategori</h3>
        <div className="space-y-3">
          {CATEGORIES.map(cat => (
            <div key={cat.id} className="flex items-center gap-3">
              <CategoryBadge categoryId={cat.id} />
              <span className="flex-1 text-sm font-medium" style={{ color: 'var(--color-text)' }}>{cat.name}</span>
              {editingBudget === cat.id ? (
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    value={budgetValue}
                    onChange={e => setBudgetValue(e.target.value)}
                    className="w-24 px-2 py-1 text-sm rounded-lg text-right outline-none"
                    style={{ backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-primary)', color: 'var(--color-text)' }}
                    autoFocus
                    onKeyDown={e => e.key === 'Enter' && saveBudget(cat.id)}
                  />
                  <button onClick={() => saveBudget(cat.id)} className="p-1 text-green-600"><Check size={16} /></button>
                  <button onClick={() => setEditingBudget(null)} className="p-1 text-red-500"><X size={16} /></button>
                </div>
              ) : (
                <button
                  onClick={() => startEditBudget(cat.id)}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg text-sm"
                  style={{ color: template[cat.id] ? 'var(--color-text)' : 'var(--color-text-secondary)' }}
                >
                  {template[cat.id] ? formatCurrency(template[cat.id]) : 'Sæt beløb'}
                  <Edit3 size={14} style={{ color: 'var(--color-text-secondary)' }} />
                </button>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Fixed expenses */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Faste udgifter</h3>
          <Button variant="ghost" className="text-xs !py-1 !px-2" onClick={() => { setEditingFixed(null); setFixedForm({ name: '', amount: '', category: 'bolig', recurrence: 'monthly' }); setShowAddFixed(true); }}>
            <Plus size={14} className="mr-1" /> Tilføj
          </Button>
        </div>

        {fixedExpenses.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Ingen faste udgifter endnu. Tilføj dine faste udgifter som husleje, Netflix osv.</p>
        ) : (
          <div className="space-y-2">
            {fixedExpenses.map(exp => (
              <div key={exp.id} className="flex items-center gap-3 py-2" style={{ borderBottom: '1px solid var(--color-border)' }}>
                <CategoryBadge categoryId={exp.category} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: 'var(--color-text)' }}>{exp.name}</p>
                  <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    {exp.recurrence === 'yearly' ? 'Årlig' : 'Månedlig'}
                  </p>
                </div>
                <span className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{formatCurrency(exp.amount)}</span>
                <button onClick={() => startEditFixed(exp)} className="p-1" style={{ color: 'var(--color-text-secondary)' }}>
                  <Edit3 size={14} />
                </button>
                <button onClick={() => removeFixed(exp.id)} className="p-1 text-red-500">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <div className="flex justify-end pt-2">
              <span className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                Total: {formatCurrency(fixedExpenses.reduce((sum, e) => sum + (e.recurrence === 'yearly' ? e.amount / 12 : e.amount), 0))}/md
              </span>
            </div>
          </div>
        )}
      </Card>

      {/* Add/Edit fixed expense modal */}
      <Modal open={showAddFixed} onClose={() => { setShowAddFixed(false); setEditingFixed(null); }} title={editingFixed ? 'Rediger fast udgift' : 'Tilføj fast udgift'}>
        <div className="space-y-3">
          <Input label="Navn" placeholder="fx Husleje" value={fixedForm.name} onChange={e => setFixedForm({ ...fixedForm, name: e.target.value })} />
          <Input label="Beløb (kr)" type="number" placeholder="0" value={fixedForm.amount} onChange={e => setFixedForm({ ...fixedForm, amount: e.target.value })} />
          <Select
            label="Kategori"
            value={fixedForm.category}
            onChange={e => setFixedForm({ ...fixedForm, category: e.target.value })}
            options={CATEGORIES.map(c => ({ value: c.id, label: c.name }))}
          />
          <Select
            label="Gentagelse"
            value={fixedForm.recurrence}
            onChange={e => setFixedForm({ ...fixedForm, recurrence: e.target.value })}
            options={[{ value: 'monthly', label: 'Månedlig' }, { value: 'yearly', label: 'Årlig' }]}
          />
          <Button onClick={handleSaveFixed} className="w-full" disabled={!fixedForm.name || !fixedForm.amount}>
            {editingFixed ? 'Gem ændringer' : 'Tilføj'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

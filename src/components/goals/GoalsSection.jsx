import { useState } from 'react';
import { Target, Plus, Trash2 } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import ProgressBar from '../ui/ProgressBar';
import { formatCurrency, calculateMonthlySavings } from '../../lib/utils';

export default function GoalsSection({ goals, addGoal, removeGoal, updateGoal }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', targetAmount: '', deadline: '', currentAmount: '' });
  const [addingAmount, setAddingAmount] = useState({});

  const handleAdd = () => {
    if (!form.name || !form.targetAmount) return;
    addGoal({
      name: form.name,
      targetAmount: Number(form.targetAmount),
      deadline: form.deadline || null,
      currentAmount: Number(form.currentAmount) || 0,
    });
    setForm({ name: '', targetAmount: '', deadline: '', currentAmount: '' });
    setShowAdd(false);
  };

  const handleAddToGoal = (goalId, amount) => {
    const goal = goals.find(g => g.id === goalId);
    if (!goal || !amount) return;
    updateGoal(goalId, { currentAmount: (goal.currentAmount || 0) + Number(amount) });
    setAddingAmount({ ...addingAmount, [goalId]: '' });
  };

  return (
    <div className="space-y-3 animate-fade-in">
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Opsparingsmål</h3>
          <Button variant="ghost" className="text-xs !py-1 !px-2" onClick={() => setShowAdd(true)}>
            <Plus size={14} className="mr-1" /> Nyt mål
          </Button>
        </div>

        {goals.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Opret et opsparingsmål for at tracke din fremgang.
          </p>
        ) : (
          <div className="space-y-4">
            {goals.map(goal => {
              const monthly = calculateMonthlySavings(goal);
              const pct = goal.targetAmount ? Math.round(((goal.currentAmount || 0) / goal.targetAmount) * 100) : 0;
              return (
                <div key={goal.id} className="p-3 rounded-xl" style={{ backgroundColor: 'var(--color-bg)' }}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Target size={16} style={{ color: 'var(--color-primary)' }} />
                      <span className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{goal.name}</span>
                    </div>
                    <button onClick={() => removeGoal(goal.id)} className="p-1 text-red-500">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <ProgressBar
                    spent={goal.currentAmount || 0}
                    budgeted={goal.targetAmount}
                    label={`${formatCurrency(goal.currentAmount || 0)} af ${formatCurrency(goal.targetAmount)}`}
                    showAmount={false}
                  />
                  <div className="flex justify-between mt-2 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    <span>{pct}% opnået</span>
                    {goal.deadline && <span>Deadline: {new Date(goal.deadline).toLocaleDateString('da-DK')}</span>}
                  </div>
                  {monthly > 0 && (
                    <p className="text-xs mt-1" style={{ color: 'var(--color-primary)' }}>
                      Du skal spare {formatCurrency(monthly)}/md for at nå målet
                    </p>
                  )}
                  {/* Add amount */}
                  <div className="flex gap-2 mt-2">
                    <input
                      type="number"
                      placeholder="Tilføj beløb"
                      value={addingAmount[goal.id] || ''}
                      onChange={e => setAddingAmount({ ...addingAmount, [goal.id]: e.target.value })}
                      className="flex-1 px-2 py-1 text-sm rounded-lg outline-none"
                      style={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                    />
                    <Button className="!py-1 !px-3 text-xs" onClick={() => handleAddToGoal(goal.id, addingAmount[goal.id])}>
                      +
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Nyt opsparingsmål">
        <div className="space-y-3">
          <Input label="Navn" placeholder="fx Husudbetaling" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <Input label="Målbeløb (kr)" type="number" placeholder="50000" value={form.targetAmount} onChange={e => setForm({ ...form, targetAmount: e.target.value })} />
          <Input label="Allerede opsparet (kr)" type="number" placeholder="0" value={form.currentAmount} onChange={e => setForm({ ...form, currentAmount: e.target.value })} />
          <Input label="Deadline" type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} />
          <Button onClick={handleAdd} className="w-full" disabled={!form.name || !form.targetAmount}>Opret mål</Button>
        </div>
      </Modal>
    </div>
  );
}

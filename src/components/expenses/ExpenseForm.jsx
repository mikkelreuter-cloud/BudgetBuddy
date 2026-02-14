import { useState, useRef, useMemo, useEffect } from 'react';
import { Camera, X, Clock } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import CategoryBadge from '../ui/CategoryBadge';
import { CATEGORIES } from '../../lib/constants';
import { formatCurrency, suggestCategory, getRecentNotes, formatDate } from '../../lib/utils';

export default function ExpenseForm({ onAdd, expenses, onNavigate }) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('mad');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [receipt, setReceipt] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const fileRef = useRef(null);

  const recentNotes = useMemo(() => getRecentNotes(expenses), [expenses]);

  // Smart category suggestion
  useEffect(() => {
    if (note.length >= 2) {
      const suggested = suggestCategory(note, expenses);
      if (suggested) setCategory(suggested);
    }
  }, [note, expenses]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;

    const expense = {
      amount: Number(amount),
      category,
      note: note.trim(),
      date,
      receipt: receipt || null,
    };

    onAdd(expense);
    setAmount('');
    setNote('');
    setReceipt(null);
    setDate(new Date().toISOString().split('T')[0]);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const handleReceipt = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setReceipt(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleQuickAdd = (item) => {
    setNote(item.note);
    setCategory(item.category);
    setAmount(item.amount.toString());
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {showSuccess && (
        <div className="p-3 rounded-xl text-center text-sm font-medium text-white animate-slide-up" style={{ backgroundColor: 'var(--color-success)' }}>
          Udgift tilføjet!
        </div>
      )}

      <Card>
        <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>Ny udgift</h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            label="Beløb (kr)"
            type="number"
            placeholder="0"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            inputMode="decimal"
            autoFocus
          />

          <Select
            label="Kategori"
            value={category}
            onChange={e => setCategory(e.target.value)}
            options={CATEGORIES.map(c => ({ value: c.id, label: c.name }))}
          />

          <Input
            label="Note (valgfri)"
            placeholder="fx Netto, benzin, restaurant..."
            value={note}
            onChange={e => setNote(e.target.value)}
          />

          <Input
            label="Dato"
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
          />

          {/* Receipt */}
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>
              Kvittering (valgfri)
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm"
                style={{ backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}
              >
                <Camera size={16} />
                {receipt ? 'Skift billede' : 'Tag billede / Upload'}
              </button>
              {receipt && (
                <button type="button" onClick={() => setReceipt(null)} className="p-1 text-red-500">
                  <X size={16} />
                </button>
              )}
              <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleReceipt} />
            </div>
            {receipt && (
              <img src={receipt} alt="Kvittering" className="mt-2 w-20 h-20 rounded-lg object-cover" />
            )}
          </div>

          <Button type="submit" className="w-full" disabled={!amount || Number(amount) <= 0}>
            Tilføj udgift
          </Button>
        </form>
      </Card>

      {/* Quick-add shortcuts */}
      {recentNotes.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Clock size={16} style={{ color: 'var(--color-text-secondary)' }} />
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Seneste</h3>
          </div>
          <div className="space-y-2">
            {recentNotes.map((item, i) => (
              <button
                key={i}
                onClick={() => handleQuickAdd(item)}
                className="w-full flex items-center gap-3 p-2 rounded-xl text-left transition-all active:scale-98"
                style={{ backgroundColor: 'var(--color-bg)' }}
              >
                <CategoryBadge categoryId={item.category} size="sm" />
                <span className="flex-1 text-sm" style={{ color: 'var(--color-text)' }}>{item.note}</span>
                <span className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>{formatCurrency(item.amount)}</span>
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Recent expenses list */}
      <Card>
        <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text)' }}>Seneste udgifter</h3>
        {expenses.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Ingen udgifter endnu.</p>
        ) : (
          <div className="space-y-2">
            {[...expenses].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10).map(exp => (
              <div key={exp.id} className="flex items-center gap-3 py-2" style={{ borderBottom: '1px solid var(--color-border)' }}>
                <CategoryBadge categoryId={exp.category} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: 'var(--color-text)' }}>
                    {exp.note || CATEGORIES.find(c => c.id === exp.category)?.name || exp.category}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{formatDate(exp.date)}</p>
                </div>
                <span className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{formatCurrency(exp.amount)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

import { Lightbulb, Check } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import CategoryBadge from '../ui/CategoryBadge';
import { CATEGORIES } from '../../lib/constants';
import { formatCurrency, suggestBudgets } from '../../lib/utils';

export default function BudgetSuggestions({ snapshots, template, updateTemplate }) {
  const suggestions = suggestBudgets(snapshots);

  if (Object.keys(suggestions).length === 0) {
    return (
      <Card>
        <div className="flex items-center gap-2 mb-2">
          <Lightbulb size={16} style={{ color: 'var(--color-warning)' }} />
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Budget-forslag</h3>
        </div>
        <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          Afslut mindst 1 måned for at få budget-forslag baseret på dit faktiske forbrug.
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex items-center gap-2 mb-3">
        <Lightbulb size={16} style={{ color: 'var(--color-warning)' }} />
        <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Budget-forslag</h3>
      </div>
      <p className="text-xs mb-4" style={{ color: 'var(--color-text-secondary)' }}>
        Baseret på dit faktiske forbrug de seneste måneder:
      </p>
      <div className="space-y-3">
        {CATEGORIES.map(cat => {
          const suggestion = suggestions[cat.id];
          if (!suggestion) return null;
          const current = template[cat.id] || 0;
          const diff = suggestion - current;

          return (
            <div key={cat.id} className="flex items-center gap-3">
              <CategoryBadge categoryId={cat.id} size="sm" />
              <div className="flex-1">
                <p className="text-sm" style={{ color: 'var(--color-text)' }}>{cat.name}</p>
                <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  Nu: {formatCurrency(current)} → Forslag: {formatCurrency(suggestion)}
                  {diff !== 0 && (
                    <span style={{ color: diff > 0 ? '#dc2626' : '#16a34a' }}> ({diff > 0 ? '+' : ''}{formatCurrency(diff)})</span>
                  )}
                </p>
              </div>
              <Button
                variant="ghost"
                className="!py-1 !px-2 text-xs"
                onClick={() => updateTemplate(cat.id, suggestion)}
              >
                <Check size={14} />
              </Button>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

import { getStatusColor, getPercentage, formatCurrency } from '../../lib/utils';

export default function ProgressBar({ spent, budgeted, label, showAmount = true }) {
  const pct = getPercentage(spent, budgeted);
  const color = getStatusColor(pct);
  const clamped = Math.min(pct, 100);

  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{label}</span>
          {showAmount && (
            <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              {formatCurrency(spent)} / {formatCurrency(budgeted)}
            </span>
          )}
        </div>
      )}
      <div className="w-full h-3 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-border)' }}>
        <div
          className="h-full rounded-full progress-bar-fill"
          style={{ width: `${clamped}%`, backgroundColor: color }}
        />
      </div>
      <div className="flex justify-end mt-0.5">
        <span className="text-xs font-medium" style={{ color }}>{pct}%</span>
      </div>
    </div>
  );
}

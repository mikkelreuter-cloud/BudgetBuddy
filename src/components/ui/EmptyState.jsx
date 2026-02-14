export default function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      {Icon && (
        <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: 'var(--color-border)' }}>
          <Icon size={28} style={{ color: 'var(--color-text-secondary)' }} />
        </div>
      )}
      <h3 className="text-base font-semibold mb-1" style={{ color: 'var(--color-text)' }}>{title}</h3>
      {description && (
        <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{description}</p>
      )}
    </div>
  );
}

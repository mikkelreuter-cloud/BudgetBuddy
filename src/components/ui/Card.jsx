export default function Card({ children, className = '', onClick }) {
  return (
    <div
      className={`rounded-2xl p-4 shadow-sm ${className}`}
      style={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)' }}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

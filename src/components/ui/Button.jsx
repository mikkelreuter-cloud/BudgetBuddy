export default function Button({ children, onClick, variant = 'primary', className = '', disabled = false, type = 'button' }) {
  const base = 'tap-target inline-flex items-center justify-center rounded-xl px-4 py-3 font-semibold text-sm transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none';

  const variants = {
    primary: 'text-white',
    secondary: '',
    danger: 'text-white',
    ghost: '',
  };

  const styles = {
    primary: { backgroundColor: 'var(--color-primary)' },
    secondary: { backgroundColor: 'var(--color-border)', color: 'var(--color-text)' },
    danger: { backgroundColor: 'var(--color-danger)' },
    ghost: { backgroundColor: 'transparent', color: 'var(--color-text-secondary)' },
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${className}`}
      style={styles[variant]}
    >
      {children}
    </button>
  );
}

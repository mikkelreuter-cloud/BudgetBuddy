export const CATEGORIES = [
  { id: 'bolig', name: 'Bolig', icon: 'Home', color: '#2563eb' },
  { id: 'faste', name: 'Øvrige faste', icon: 'Receipt', color: '#7c3aed' },
  { id: 'transport', name: 'Transport', icon: 'Car', color: '#0891b2' },
  { id: 'mad', name: 'Mad', icon: 'UtensilsCrossed', color: '#16a34a' },
  { id: 'diverse', name: 'Diverse', icon: 'ShoppingBag', color: '#d97706' },
  { id: 'opsparing', name: 'Opsparing & Investering', icon: 'PiggyBank', color: '#dc2626' },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));

export const RECURRENCE_OPTIONS = [
  { value: 'monthly', label: 'Månedlig' },
  { value: 'yearly', label: 'Årlig' },
];

export const MONTHS_DA = [
  'Januar', 'Februar', 'Marts', 'April', 'Maj', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'December',
];

export const BADGE_DEFINITIONS = [
  { id: 'first_expense', name: 'Første udgift', description: 'Loggede din første udgift', icon: 'Star' },
  { id: 'streak_7', name: '7 dages streak', description: '7 dage i træk med loggede udgifter', icon: 'Flame' },
  { id: 'streak_21', name: '21 dages streak', description: '21 dage i træk med loggede udgifter', icon: 'Flame' },
  { id: 'streak_30', name: '30 dages streak', description: '30 dage i træk med loggede udgifter', icon: 'Flame' },
  { id: 'under_budget_1', name: 'Budget-mester', description: '1 måned under budget i alle kategorier', icon: 'Trophy' },
  { id: 'under_budget_3', name: 'Budget-legende', description: '3 måneder i træk under budget', icon: 'Crown' },
  { id: 'goal_reached', name: 'Mål nået!', description: 'Nåede et opsparingsmål', icon: 'Target' },
  { id: 'first_month', name: 'Første måned', description: 'Afsluttede din første måned', icon: 'Calendar' },
  { id: 'income_logged', name: 'Indkomst logget', description: 'Loggede din første indkomst', icon: 'Banknote' },
  { id: 'category_under_3', name: 'Kategori-mester', description: '3 måneder under budget i én kategori', icon: 'Medal' },
];

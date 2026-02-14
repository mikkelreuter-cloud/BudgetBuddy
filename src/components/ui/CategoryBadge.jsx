import { CATEGORY_MAP } from '../../lib/constants';
import { Home, Receipt, Car, UtensilsCrossed, ShoppingBag, PiggyBank } from 'lucide-react';

const iconMap = { Home, Receipt, Car, UtensilsCrossed, ShoppingBag, PiggyBank };

export default function CategoryBadge({ categoryId, size = 'sm' }) {
  const cat = CATEGORY_MAP[categoryId];
  if (!cat) return null;

  const Icon = iconMap[cat.icon];
  const sizeClasses = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  const iconSize = size === 'sm' ? 16 : 20;

  return (
    <div
      className={`${sizeClasses} rounded-full flex items-center justify-center flex-shrink-0`}
      style={{ backgroundColor: cat.color + '20' }}
    >
      {Icon && <Icon size={iconSize} color={cat.color} />}
    </div>
  );
}
